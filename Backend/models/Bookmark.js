import mongoose from "mongoose";

const { Schema } = mongoose;

const bookmarkSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    post: {
      type: Schema.Types.ObjectId,
      ref: "Post",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// A user can bookmark a particular post only once.
bookmarkSchema.index(
  { user: 1, post: 1 },
  { unique: true }
);

// Efficiently retrieve a user's bookmarks in chronological order.
bookmarkSchema.index({ user: 1, createdAt: -1 });

const Bookmark = mongoose.model("Bookmark", bookmarkSchema);

export default Bookmark;