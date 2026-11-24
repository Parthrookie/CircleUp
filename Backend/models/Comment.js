import mongoose from "mongoose";

const { Schema } = mongoose;

const commentSchema = new Schema(
  {
    // User who wrote the comment
    author: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Post this comment belongs to
    post: {
      type: Schema.Types.ObjectId,
      ref: "Post",
      required: true,
    },

    // Parent comment (null means it's a main comment)
    parentComment: {
      type: Schema.Types.ObjectId,
      ref: "Comment",
      default: null,
    },

    // Comment text
    content: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 2000,
    },

    // Users who liked this comment
    likes: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    // Track editing
    isEdited: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// =====================================
// INDEXES
// =====================================

// Retrieve comments belonging to a post
commentSchema.index({ post: 1, createdAt: -1 });

// Retrieve replies belonging to a parent comment
commentSchema.index({ parentComment: 1, createdAt: 1 });

// Retrieve comments written by a user
commentSchema.index({ author: 1, createdAt: -1 });

// =====================================
// MODEL
// =====================================

const Comment = mongoose.model("Comment", commentSchema);

export default Comment;