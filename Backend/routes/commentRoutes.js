import express from "express";

import {
  createComment,
  getPostComments,
  updateComment,
  deleteComment,
  likeComment,
  unlikeComment,
} from "../controllers/commentController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

// Create and retrieve comments for a post.
router
  .route("/post/:postId")
  .get(getPostComments)
  .post(createComment);

// Edit and delete individual comments.
router
  .route("/:id")
  .put(updateComment)
  .delete(deleteComment);

// Like and unlike comments.
router.post("/:id/like", likeComment);
router.delete("/:id/like", unlikeComment);

export default router;