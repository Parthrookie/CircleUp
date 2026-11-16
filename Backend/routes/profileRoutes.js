import express from "express";

import {
  getProfile,
  updateProfile,
} from "../controllers/profileController.js";

import {
  uploadProfileImage,
  updateCoverPosition,
  deleteProfileImage,
} from "../controllers/profileImageController.js";

import { protect } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

// All profile routes require authentication
router.use(protect);

// Get and update profile
router.get("/", getProfile);
router.put("/", updateProfile);

// Upload avatar or cover image
router.post(
  "/images/:type",
  upload.single("image"),
  uploadProfileImage
);

// Remove avatar or cover image
router.delete("/images/:type", deleteProfileImage);

// Save cover image crop position
router.patch("/cover-position", updateCoverPosition);

export default router;