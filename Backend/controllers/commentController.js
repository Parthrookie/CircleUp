import mongoose from "mongoose";
import Comment from "../models/Comment.js";
import Post from "../models/Post.js";
import Community from "../models/Community.js";
import { canReadCommunity } from "../utils/communityAccess.js";

// =====================================
// HELPERS
// =====================================

const isValidObjectId = (id) =>
  mongoose.Types.ObjectId.isValid(id);

const populateComment = (query) =>
  query.populate("author", "name username avatar");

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

const handleError = (res, error) => {
  if (error.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }

  console.error("Comment Controller Error:", error);

  return res.status(500).json({
    success: false,
    message: "Something went wrong while processing the comment.",
  });
};

// =====================================
// CREATE COMMENT / REPLY
// =====================================

export const createComment = async (req, res) => {
  try {
    const { postId } = req.params;
    const { content, parentComment } = req.body;

    if (!isValidObjectId(postId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid post ID.",
      });
    }

    if (!content || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: "Comment content is required.",
      });
    }

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found.",
      });
    }

    const community = await Community.findById(post.community);

    if (!community || !canReadCommunity(community, req.user._id)) {
  return res.status(403).json({
    success: false,
    message: "You cannot comment on posts from this community.",
  });
}

    // Validate the parent comment when creating a reply.
    if (parentComment) {
      if (!isValidObjectId(parentComment)) {
        return res.status(400).json({
          success: false,
          message: "Invalid parent comment ID.",
        });
      }

      const parent = await Comment.findOne({
        _id: parentComment,
        post: postId,
      });

      if (!parent) {
        return res.status(404).json({
          success: false,
          message: "Parent comment not found.",
        });
      }
    }

    const comment = await Comment.create({
      author: req.user._id,
      post: postId,
      parentComment: parentComment || null,
      content: content.trim(),
    });

    const populatedComment = await populateComment(
      Comment.findById(comment._id)
    );

    return res.status(201).json({
      success: true,
      message: parentComment
        ? "Reply added successfully."
        : "Comment added successfully.",
      comment: populatedComment,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// =====================================
// GET POST COMMENTS
// =====================================

export const getPostComments = async (req, res) => {
  try {
    const { postId } = req.params;

    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(
      Math.max(Number(req.query.limit) || 20, 1),
      50
    );

    if (!isValidObjectId(postId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid post ID.",
      });
    }

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found.",
      });
    }

    const community = await Community.findById(post.community);

    // Public communities' comments are readable; writing still requires
    // membership (see createComment and the like endpoints).
    if (!community || !canReadCommunity(community, req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "You cannot access these comments.",
      });
    }

    const filter = { post: postId };

    const [comments, total] = await Promise.all([
      populateComment(
        Comment.find(filter)
          .sort({ createdAt: 1 })
          .skip((page - 1) * limit)
          .limit(limit)
      ),
      Comment.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      count: comments.length,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      comments,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// =====================================
// UPDATE COMMENT
// =====================================

export const updateComment = async (req, res) => {
  try {
    const { id } = req.params;
    const { content } = req.body;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid comment ID.",
      });
    }

    if (!content || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: "Comment content is required.",
      });
    }

    const comment = await Comment.findById(id);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found.",
      });
    }

    if (String(comment.author) !== String(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "Only the comment author can edit this comment.",
      });
    }

    comment.content = content.trim();
    comment.isEdited = true;

    await comment.save();

    const updatedComment = await populateComment(
      Comment.findById(comment._id)
    );

    return res.status(200).json({
      success: true,
      message: "Comment updated successfully.",
      comment: updatedComment,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// =====================================
// DELETE COMMENT AND ITS REPLIES
// =====================================

export const deleteComment = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid comment ID.",
      });
    }

    const comment = await Comment.findById(id);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found.",
      });
    }

    const post = await Post.findById(comment.post);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Associated post not found.",
      });
    }

    const community = await Community.findById(post.community);

    const isAuthor =
      String(comment.author) === String(req.user._id);

    const canModerate =
      community &&
      isModeratorOrOwner(community, req.user._id);

    if (!isAuthor && !canModerate) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to delete this comment.",
      });
    }

    // Find all comments belonging to this post.
    const allComments = await Comment.find({
      post: post._id,
    }).select("_id parentComment");

    // Collect the selected comment and all its descendants.
    const commentsToDelete = new Set([String(comment._id)]);

    let foundNewReplies = true;

    while (foundNewReplies) {
      foundNewReplies = false;

      for (const item of allComments) {
        const itemId = String(item._id);
        const parentId = item.parentComment
          ? String(item.parentComment)
          : null;

        if (
          parentId &&
          commentsToDelete.has(parentId) &&
          !commentsToDelete.has(itemId)
        ) {
          commentsToDelete.add(itemId);
          foundNewReplies = true;
        }
      }
    }

    await Comment.deleteMany({
      _id: { $in: [...commentsToDelete] },
    });

    return res.status(200).json({
      success: true,
      message: "Comment and its replies deleted successfully.",
      deletedCount: commentsToDelete.size,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// =====================================
// LIKE COMMENT
// =====================================

export const likeComment = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid comment ID.",
      });
    }

    const comment = await Comment.findById(id);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found.",
      });
    }

    const post = await Post.findById(comment.post);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Associated post not found.",
      });
    }

    const community = await Community.findById(post.community);

    if (!community || !canReadCommunity(community, req.user._id)) {
  return res.status(403).json({
    success: false,
    message: "You cannot like on posts from this community.",
  });
}

    const updatedComment = await Comment.findByIdAndUpdate(
      id,
      {
        $addToSet: { likes: req.user._id },
      },
      { new: true }
    );

    return res.status(200).json({
      success: true,
      message: "Comment liked successfully.",
      likeCount: updatedComment.likes.length,
      isLiked: true,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// =====================================
// UNLIKE COMMENT
// =====================================

export const unlikeComment = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid comment ID.",
      });
    }

    const comment = await Comment.findById(id);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found.",
      });
    }

    const post = await Post.findById(comment.post);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Associated post not found.",
      });
    }

    const community = await Community.findById(post.community);

   if (!community || !canReadCommunity(community, req.user._id)) {
  return res.status(403).json({
    success: false,
    message: "You cannot unlike on posts from this community.",
  });
}

    const updatedComment = await Comment.findByIdAndUpdate(
      id,
      {
        $pull: { likes: req.user._id },
      },
      { new: true }
    );

    return res.status(200).json({
      success: true,
      message: "Comment unliked successfully.",
      likeCount: updatedComment.likes.length,
      isLiked: false,
    });
  } catch (error) {
    return handleError(res, error);
  }
};