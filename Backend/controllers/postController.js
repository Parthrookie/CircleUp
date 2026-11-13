import mongoose from "mongoose";
import Post from "../models/Post.js";
import Comment from "../models/Comment.js";
import Community from "../models/Community.js";
import deleteFromCloudinary from "../utils/cloudinaryDelete.js";

// =====================================
// HELPERS
// =====================================

const isValidObjectId = (id) =>
  mongoose.Types.ObjectId.isValid(id);

const populatePost = (query) =>
  query
    .populate("author", "name username avatar")
    .populate("community", "name slug icon color");

const isCommunityMember = (community, userId) =>
  community.members.some(
    (member) => String(member.user) === String(userId)
  );

const isModeratorOrOwner = (community, userId) =>
  community.members.some(
    (member) =>
      String(member.user) === String(userId) &&
      ["owner", "moderator"].includes(member.role)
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
    })
  );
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
    isExpired: poll.expiresAt
      ? new Date() >= new Date(poll.expiresAt)
      : false,

    totalVotes,

    selectedOptionIds: poll.options
      .filter((option) =>
        option.votes.some(
          (userId) => userId.toString() === currentUserId.toString()
        )
      )
      .map((option) => option._id),

    options: poll.options.map((option) => {
      const voteCount = option.votes.length;

      return {
        _id: option._id,
        text: option.text,
        voteCount,
        percentage:
          totalVotes === 0
            ? 0
            : Math.round((voteCount / totalVotes) * 100),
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

    const populatedPost = await populatePost(
      Post.findById(post._id)
    );

    return res.status(201).json({
      success: true,
      message: "Post created successfully.",
      post: {
  ...populatedPost.toObject(),
  poll: formatPollResults(populatedPost.poll, req.user._id),
  commentCount: 0,
},
    });
  }  catch (error) {
  // Clean up Cloudinary files if post creation fails.
  if (req.uploadedMedia?.length) {
    await Promise.allSettled(
      req.uploadedMedia.map((media) =>
        deleteFromCloudinary(media.publicId, media.type)
      )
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
    const limit = Math.min(
      Math.max(Number(req.query.limit) || 10, 1),
      50
    );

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
          .limit(limit)
      ),
      Post.countDocuments(filter),
    ]);

    const postsWithCounts = await getCommentCounts(
  posts,
  req.user._id
);

    return res.status(200).json({
      success: true,
      count: posts.length,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      posts: postsWithCounts,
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

    return res.status(200).json({
      success: true,
      post: {
  ...post.toObject(),
  poll: formatPollResults(post.poll, req.user._id),
  commentCount,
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
          deleteFromCloudinary(media.publicId, media.type)
        )
      );
    }

    const updatedPost = await populatePost(
      Post.findById(post._id)
    );

    const commentCount = await Comment.countDocuments({
      post: post._id,
    });

    return res.status(200).json({
      success: true,
      message: "Post updated successfully.",
      post: {
        ...updatedPost.toObject(),
        poll: formatPollResults(updatedPost.poll, req.user._id),
        commentCount,
      },
    });
  } catch (error) {
    // Clean up newly uploaded files if the update fails.
    if (newMediaUploaded && req.uploadedMedia?.length > 0) {
      await Promise.allSettled(
        req.uploadedMedia.map((media) =>
          deleteFromCloudinary(media.publicId, media.type)
        )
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

    const isAuthor =
      String(post.author) === String(req.user._id);

    const community = await Community.findById(post.community);

    const canModerate =
      community &&
      isModeratorOrOwner(community, req.user._id);

    if (!isAuthor && !canModerate) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to delete this post.",
      });
    }

  // Delete associated comments.
await Comment.deleteMany({ post: post._id });

// Delete associated media from Cloudinary.
if (post.media?.length) {
  const cleanupResults = await Promise.allSettled(
    post.media.map((media) =>
      deleteFromCloudinary(media.publicId, media.type)
    )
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
      { new: true }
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
      { new: true }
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