import mongoose from "mongoose";
import Post from "../models/Post.js";
import Comment from "../models/Comment.js";
import Community from "../models/Community.js";
import Bookmark from "../models/Bookmark.js";
import deleteFromCloudinary from "../utils/cloudinaryDelete.js";

// =====================================
// HELPERS
// =====================================

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const populatePost = (query) =>
  query
    .populate("author", "name username avatar")
    .populate("community", "name slug icon color");

const isCommunityMember = (community, userId) =>
  community.members.some((member) => String(member.user) === String(userId));

const isModeratorOrOwner = (community, userId) =>
  community.members.some(
    (member) =>
      String(member.user) === String(userId) &&
      ["owner", "moderator"].includes(member.role),
  );

const getCommentCounts = async (posts, currentUserId) => {
  return Promise.all(
    posts.map(async (post) => {
      const commentCount = await Comment.countDocuments({
        post: post._id,
      });

      const postObject = post.toObject();

      return {
        ...postObject,
        poll: formatPollResults(postObject.poll, currentUserId),
        commentCount,
      };
    }),
  );
};

const addBookmarkStatus = async (posts, userId) => {
  if (!posts.length) return [];

  const bookmarks = await Bookmark.find({
    user: userId,
    post: {
      $in: posts.map((post) => post._id),
    },
  })
    .select("post")
    .lean();

  const bookmarkedPostIds = new Set(
    bookmarks.map((bookmark) => String(bookmark.post)),
  );

  return posts.map((post) => ({
    ...post,
    isBookmarked: bookmarkedPostIds.has(String(post._id)),
  }));
};

// =====================================
// FORMAT POLL RESULTS
// =====================================

const formatPollResults = (poll, currentUserId) => {
  if (!poll) return null;

  const uniqueVoters = new Set();

  poll.options.forEach((option) => {
    option.votes.forEach((userId) => {
      uniqueVoters.add(userId.toString());
    });
  });

  const totalVotes = uniqueVoters.size;

  return {
    question: poll.question,
    allowMultipleVotes: poll.allowMultipleVotes,
    expiresAt: poll.expiresAt,
    isExpired: poll.expiresAt ? new Date() >= new Date(poll.expiresAt) : false,

    totalVotes,

    selectedOptionIds: poll.options
      .filter((option) =>
        option.votes.some(
          (userId) => userId.toString() === currentUserId.toString(),
        ),
      )
      .map((option) => option._id),

    options: poll.options.map((option) => {
      const voteCount = option.votes.length;

      return {
        _id: option._id,
        text: option.text,
        voteCount,
        percentage:
          totalVotes === 0 ? 0 : Math.round((voteCount / totalVotes) * 100),
      };
    }),
  };
};

const handleError = (res, error) => {
  if (error.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }

  console.error("Post Controller Error:", error);

  return res.status(500).json({
    success: false,
    message: "Something went wrong while processing the post.",
  });
};

// =====================================
// CREATE POST
// =====================================

export const createPost = async (req, res) => {
  try {
    const {
      communityId,
      type = "text",
      title,
      content,
      tag,
      poll,
      hashtags,
      mentions,
      isSpoiler,
      spoilerLabel,
      linkPreview,
    } = req.body;

    if (!communityId || !isValidObjectId(communityId)) {
      return res.status(400).json({
        success: false,
        message: "A valid community ID is required.",
      });
    }

    const community = await Community.findById(communityId);

    if (!community) {
      return res.status(404).json({
        success: false,
        message: "Community not found.",
      });
    }

    if (!isCommunityMember(community, req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "You must be a community member to create posts.",
      });
    }

    const allowedTypes = ["text", "image", "video", "poll"];

    if (!allowedTypes.includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid post type.",
      });
    }

    // Media uploads will be connected through upload middleware.
    const media = req.uploadedMedia || [];

    const post = await Post.create({
      type,
      title,
      content,
      tag,
      author: req.user._id,
      community: community._id,
      media,
      poll: type === "poll" ? poll : null,
      hashtags: Array.isArray(hashtags) ? hashtags : [],
      mentions: Array.isArray(mentions) ? mentions : [],
      isSpoiler: Boolean(isSpoiler),
      spoilerLabel,
      linkPreview: linkPreview || null,
    });

    const populatedPost = await populatePost(Post.findById(post._id));

    return res.status(201).json({
      success: true,
      message: "Post created successfully.",
      post: {
        ...populatedPost.toObject(),
        poll: formatPollResults(populatedPost.poll, req.user._id),
        commentCount: 0,
        isBookmarked: false,
      },
    });
  } catch (error) {
    // Clean up Cloudinary files if post creation fails.
    if (req.uploadedMedia?.length) {
      await Promise.allSettled(
        req.uploadedMedia.map((media) =>
          deleteFromCloudinary(media.publicId, media.type),
        ),
      );
    }

    return handleError(res, error);
  }
};

// =====================================
// GET COMMUNITY POSTS
// =====================================

export const getCommunityPosts = async (req, res) => {
  try {
    const { communityId } = req.params;

    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 50);

    if (!isValidObjectId(communityId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid community ID.",
      });
    }

    const community = await Community.findById(communityId);

    if (!community) {
      return res.status(404).json({
        success: false,
        message: "Community not found.",
      });
    }

    if (!isCommunityMember(community, req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "You cannot access this community's posts.",
      });
    }

    const filter = { community: communityId };

    const [posts, total] = await Promise.all([
      populatePost(
        Post.find(filter)
          .sort({ createdAt: -1 })
          .skip((page - 1) * limit)
          .limit(limit),
      ),
      Post.countDocuments(filter),
    ]);

    const postsWithCounts = await getCommentCounts(posts, req.user._id);

    const postsWithBookmarkStatus = await addBookmarkStatus(
      postsWithCounts,
      req.user._id,
    );

    return res.status(200).json({
      success: true,
      count: posts.length,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      posts: postsWithBookmarkStatus,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// =====================================
// GET GLOBAL FEED
// =====================================

// =====================================
// GET GLOBAL FEED
// =====================================

export const getFeedPosts = async (req, res) => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 5, 1), 50);

    const tab = req.query.tab || "for-you";
    const seed = String(req.query.seed || "circleup-default");

    const allowedTabs = ["for-you", "following", "trending", "discover"];

    if (!allowedTabs.includes(tab)) {
      return res.status(400).json({
        success: false,
        message: "Invalid feed tab.",
      });
    }

    const userId = req.user._id;

    // Find communities the user has joined or can publicly access.
    const communities = await Community.find({
      $or: [
        { privacy: "public" },
        { "members.user": userId },
        { owner: userId },
      ],
    }).select("_id privacy members owner category");

    const joinedCommunityIds = communities
      .filter(
        (community) =>
          String(community.owner) === String(userId) ||
          isCommunityMember(community, userId),
      )
      .map((community) => community._id);

    let accessibleCommunityIds = [];

    if (tab === "for-you") {
      accessibleCommunityIds = communities.map(
        (community) => community._id,
      );
    } else if (tab === "following") {
      accessibleCommunityIds = joinedCommunityIds;
    } else if (tab === "trending") {
      accessibleCommunityIds = communities.map(
        (community) => community._id,
      );
    } else if (tab === "discover") {
      accessibleCommunityIds = communities
        .filter(
          (community) =>
            community.privacy === "public" &&
            !joinedCommunityIds.some(
              (id) => String(id) === String(community._id),
            ),
        )
        .map((community) => community._id);
    }

    if (accessibleCommunityIds.length === 0) {
      return res.status(200).json({
        success: true,
        count: 0,
        total: 0,
        page,
        totalPages: 0,
        posts: [],
      });
    }

    // Aggregate accessible posts.
    const pipeline = [
      {
        $match: {
          community: {
            $in: accessibleCommunityIds,
          },
        },
      },
      {
        $lookup: {
          from: Comment.collection.name,
          localField: "_id",
          foreignField: "post",
          as: "feedComments",
        },
      },
      {
        $addFields: {
          commentCount: {
            $size: "$feedComments",
          },
          engagementScore: {
            $add: [
              {
                $size: {
                  $ifNull: ["$likes", []],
                },
              },
              {
                $multiply: [{ $size: "$feedComments" }, 2],
              },
            ],
          },
        },
      },
      {
        $project: {
          feedComments: 0,
        },
      },
    ];

    // Keep the existing sorting for other feed tabs.
    if (tab === "trending") {
      pipeline.push({
        $sort: {
          engagementScore: -1,
          createdAt: -1,
        },
      });
    } else if (tab !== "for-you") {
      pipeline.push({
        $sort: {
          createdAt: -1,
        },
      });
    }

    pipeline.push({
      $unset: "engagementScore",
    });

    let posts = [];
    let total = 0;

    if (tab === "for-you") {
      // Fetch all matching posts before pagination.
      // This allows us to shuffle the complete feed consistently.
      posts = await Post.aggregate(pipeline);

      total = posts.length;

      // Generate a deterministic hash from the seed and post ID.
      const getSeededHash = (value) => {
        let hash = 2166136261;

        for (let i = 0; i < value.length; i++) {
          hash ^= value.charCodeAt(i);
          hash = Math.imul(hash, 16777619);
        }

        return hash >>> 0;
      };

      // Same seed = same order.
      // Different seed = different order.
      posts.sort((a, b) => {
        const hashA = getSeededHash(`${seed}:${a._id}`);
        const hashB = getSeededHash(`${seed}:${b._id}`);

        return hashA - hashB;
      });

      // Apply pagination after shuffling.
      posts = posts.slice((page - 1) * limit, page * limit);
    } else {
      // Existing pagination behavior for other tabs.
      const [result] = await Post.aggregate([
        ...pipeline,
        {
          $facet: {
            posts: [
              {
                $skip: (page - 1) * limit,
              },
              {
                $limit: limit,
              },
            ],
            totalCount: [
              {
                $count: "total",
              },
            ],
          },
        },
      ]);

      posts = result?.posts || [];
      total = result?.totalCount?.[0]?.total || 0;
    }

    // Populate author and community information.
    const populatedPosts = await Post.populate(posts, [
      {
        path: "author",
        select: "name username avatar",
      },
      {
        path: "community",
        select: "name slug icon color",
      },
    ]);

    // Format polls and retain comment counts.
    const formattedPosts = populatedPosts.map((post) => {
      const postObject =
        typeof post.toObject === "function" ? post.toObject() : post;

      return {
        ...postObject,
        poll: formatPollResults(postObject.poll, userId),
        commentCount: postObject.commentCount || 0,
      };
    });

    const postsWithBookmarkStatus = await addBookmarkStatus(
      formattedPosts,
      userId,
    );

    return res.status(200).json({
      success: true,
      count: postsWithBookmarkStatus.length,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      posts: postsWithBookmarkStatus,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// =====================================
// GET CURRENT USER'S POSTS
// =====================================

export const getUserPosts = async (req, res) => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 50);

    const filter = {
      author: req.user._id,
    };

    const [posts, total] = await Promise.all([
      populatePost(
        Post.find(filter)
          .sort({ createdAt: -1 })
          .skip((page - 1) * limit)
          .limit(limit),
      ),
      Post.countDocuments(filter),
    ]);

    const postsWithCounts = await getCommentCounts(posts, req.user._id);

    const postsWithBookmarkStatus = await addBookmarkStatus(
      postsWithCounts,
      req.user._id,
    );

    return res.status(200).json({
      success: true,
      count: postsWithBookmarkStatus.length,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      posts: postsWithBookmarkStatus,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// =====================================
// GET SINGLE POST
// =====================================

export const getPostById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid post ID.",
      });
    }

    const post = await populatePost(Post.findById(id));

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found.",
      });
    }

    const community = await Community.findById(post.community._id);

    if (!community || !isCommunityMember(community, req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "You cannot access this post.",
      });
    }

    const commentCount = await Comment.countDocuments({
      post: post._id,
    });

    const isBookmarked = Boolean(
      await Bookmark.exists({
        user: req.user._id,
        post: post._id,
      }),
    );

    return res.status(200).json({
      success: true,
      post: {
        ...post.toObject(),
        poll: formatPollResults(post.poll, req.user._id),
        commentCount,
        isBookmarked,
      },
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// =====================================
// UPDATE POST
// =====================================

export const updatePost = async (req, res) => {
  let newMediaUploaded = false;

  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid post ID.",
      });
    }

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found.",
      });
    }

    if (String(post.author) !== String(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "Only the post author can edit this post.",
      });
    }

    const allowedFields = [
      "title",
      "content",
      "tag",
      "hashtags",
      "mentions",
      "isSpoiler",
      "spoilerLabel",
      "linkPreview",
    ];

    const body = req.body || {};

    allowedFields.forEach((field) => {
      if (body[field] !== undefined) {
        post[field] = body[field];
      }
    });

    const oldMedia = [...post.media];

    // Replace existing media only when new files are uploaded.
    if (req.uploadedMedia?.length > 0) {
      newMediaUploaded = true;
      post.media = req.uploadedMedia;
    }

    // Save the updated post.
    await post.save();

    // Delete old media only after the database update succeeds.
    if (newMediaUploaded) {
      await Promise.allSettled(
        oldMedia.map((media) =>
          deleteFromCloudinary(media.publicId, media.type),
        ),
      );
    }

    const updatedPost = await populatePost(Post.findById(post._id));

    const commentCount = await Comment.countDocuments({
      post: post._id,
    });

    const isBookmarked = Boolean(
      await Bookmark.exists({
        user: req.user._id,
        post: post._id,
      }),
    );

    return res.status(200).json({
      success: true,
      message: "Post updated successfully.",
      post: {
        ...updatedPost.toObject(),
        poll: formatPollResults(updatedPost.poll, req.user._id),
        commentCount,
        isBookmarked,
      },
    });
  } catch (error) {
    // Clean up newly uploaded files if the update fails.
    if (newMediaUploaded && req.uploadedMedia?.length > 0) {
      await Promise.allSettled(
        req.uploadedMedia.map((media) =>
          deleteFromCloudinary(media.publicId, media.type),
        ),
      );
    }

    return handleError(res, error);
  }
};

// =====================================
// DELETE POST
// =====================================

export const deletePost = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid post ID.",
      });
    }

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found.",
      });
    }

    const isAuthor = String(post.author) === String(req.user._id);

    const community = await Community.findById(post.community);

    const canModerate =
      community && isModeratorOrOwner(community, req.user._id);

    if (!isAuthor && !canModerate) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to delete this post.",
      });
    }

    // Delete associated comments.
    await Comment.deleteMany({ post: post._id });

    // Delete associated bookmarks.
    await Bookmark.deleteMany({ post: post._id });

    // Delete associated media from Cloudinary.
    if (post.media?.length) {
      const cleanupResults = await Promise.allSettled(
        post.media.map((media) =>
          deleteFromCloudinary(media.publicId, media.type),
        ),
      );

      cleanupResults.forEach((result) => {
        if (result.status === "rejected") {
          console.error("Cloudinary media cleanup failed:", result.reason);
        }
      });
    }

    // Delete the post.
    await post.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Post and its comments deleted successfully.",
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// =====================================
// LIKE POST
// =====================================

export const likePost = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid post ID.",
      });
    }

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found.",
      });
    }

    const community = await Community.findById(post.community);

    if (!community || !isCommunityMember(community, req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "You must be a community member to like this post.",
      });
    }

    const updatedPost = await Post.findByIdAndUpdate(
      id,
      {
        $addToSet: { likes: req.user._id },
      },
      { new: true },
    );

    return res.status(200).json({
      success: true,
      message: "Post liked successfully.",
      likeCount: updatedPost.likes.length,
      isLiked: true,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// =====================================
// UNLIKE POST
// =====================================

export const unlikePost = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid post ID.",
      });
    }

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found.",
      });
    }

    const community = await Community.findById(post.community);

    if (!community || !isCommunityMember(community, req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "You must be a community member to unlike this post.",
      });
    }

    const updatedPost = await Post.findByIdAndUpdate(
      id,
      {
        $pull: { likes: req.user._id },
      },
      { new: true },
    );

    return res.status(200).json({
      success: true,
      message: "Post unliked successfully.",
      likeCount: updatedPost.likes.length,
      isLiked: false,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// =====================================
// SAVE POST (BOOKMARK)
// =====================================

export const savePost = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid post ID.",
      });
    }

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found.",
      });
    }

    const community = await Community.findById(post.community);

    if (!community) {
      return res.status(404).json({
        success: false,
        message: "Community not found.",
      });
    }

    // Public posts can be bookmarked by anyone.
    // Private posts require community membership.
    if (
      community.privacy === "private" &&
      !isCommunityMember(community, req.user._id)
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot bookmark posts from this private community.",
      });
    }

    await Bookmark.updateOne(
      {
        user: req.user._id,
        post: post._id,
      },
      {
        $setOnInsert: {
          user: req.user._id,
          post: post._id,
        },
      },
      {
        upsert: true,
      },
    );

    return res.status(200).json({
      success: true,
      message: "Post bookmarked successfully.",
      isBookmarked: true,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// =====================================
// REMOVE BOOKMARK
// =====================================

export const removeSavedPost = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid post ID.",
      });
    }

    await Bookmark.deleteOne({
      user: req.user._id,
      post: id,
    });

    return res.status(200).json({
      success: true,
      message: "Bookmark removed successfully.",
      isBookmarked: false,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// =====================================
// GET SAVED POSTS
// =====================================

export const getSavedPosts = async (req, res) => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);

    const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 50);

    const bookmarks = await Bookmark.find({
      user: req.user._id,
    })
      .sort({ createdAt: -1 })
      .populate({
        path: "post",
        populate: [
          {
            path: "author",
            select: "name username avatar",
          },
          {
            path: "community",
            select: "name slug icon color privacy members owner",
          },
        ],
      });

    // Exclude deleted posts and posts in inaccessible private communities.
    const accessibleBookmarks = bookmarks.filter((bookmark) => {
      const post = bookmark.post;

      if (!post || !post.community) {
        return false;
      }

      const community = post.community;

      if (community.privacy !== "private") {
        return true;
      }

      return (
        String(community.owner) === String(req.user._id) ||
        isCommunityMember(community, req.user._id)
      );
    });

    const total = accessibleBookmarks.length;

    const paginatedBookmarks = accessibleBookmarks.slice(
      (page - 1) * limit,
      page * limit,
    );

    const posts = await Promise.all(
      paginatedBookmarks.map(async (bookmark) => {
        const post = bookmark.post;

        const commentCount = await Comment.countDocuments({
          post: post._id,
        });

        const postObject = post.toObject();

        return {
          ...postObject,
          poll: formatPollResults(postObject.poll, req.user._id),
          commentCount,
          isBookmarked: true,
          bookmarkedAt: bookmark.createdAt,
        };
      }),
    );

    return res.status(200).json({
      success: true,
      count: posts.length,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      posts,
    });
  } catch (error) {
    return handleError(res, error);
  }
};
