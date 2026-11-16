import express from "express";

import {
  createPost,
  getCommunityPosts,
  getFeedPosts,
  getUserPosts,
  getPostById,
  updatePost,
  deletePost,
  likePost,
  unlikePost,
  getSavedPosts,
savePost,
removeSavedPost,
} from "../controllers/postController.js";

import { protect } from "../middleware/authMiddleware.js";

import {
  uploadPostMedia,
  validatePostMedia,
} from "../middleware/postUploadMiddleware.js";

import {
  uploadPostMediaToCloudinary,
} from "../middleware/postCloudinaryMiddleware.js";



import {
  voteOnPoll,
  removePollVote,
} from "../controllers/pollController.js";

const router = express.Router();

router.use(protect);

// Create a post with optional media
router.post(
  "/",
  uploadPostMedia,
  validatePostMedia,
  uploadPostMediaToCloudinary,
  createPost
);

// Get community posts
router.get("/community/:communityId", getCommunityPosts);

router.get("/feed", getFeedPosts);
router.get("/user", getUserPosts);

// Bookmarks
router.get("/saved", getSavedPosts);
router.post("/:id/save", savePost);
router.delete("/:id/save", removeSavedPost);

// Get an individual post
router.get("/:id", getPostById);

// Edit a post
router.put(
  "/:id",
  uploadPostMedia,
  validatePostMedia,
  uploadPostMediaToCloudinary,
  updatePost
);

// Delete a post
router.delete("/:id", deletePost);

router.post("/:id/like", likePost);
router.delete("/:id/like", unlikePost);

// Poll voting
router.post("/:id/vote", voteOnPoll);
router.delete("/:id/vote", removePollVote);

export default router;