import express from "express";

import {
  getProfile,
  updateProfile,
} from "../controllers/profileController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// All profile routes require authentication
router.use(protect);

// Get current user's profile
router.get("/", getProfile);

// Update current user's profile
router.put("/", updateProfile);

export default router;
