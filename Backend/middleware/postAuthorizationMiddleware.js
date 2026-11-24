import mongoose from "mongoose";
import Community from "../models/Community.js";
import Post from "../models/Post.js";
import { isCommunityMember } from "../utils/communityAccess.js";

// =====================================
// PRE-UPLOAD AUTHORIZATION
// =====================================
//
// These run BEFORE media is uploaded to Cloudinary, so an unauthorized
// or malformed request is rejected without storing any files.

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const ALLOWED_TYPES = ["text", "image", "video", "poll"];

export const authorizePostCreate = async (req, res, next) => {
  try {
    const { communityId, type = "text" } = req.body || {};

    if (!communityId || !isValidObjectId(communityId)) {
      return res.status(400).json({
        success: false,
        message: "A valid community ID is required.",
      });
    }

    if (!ALLOWED_TYPES.includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid post type.",
      });
    }

    const community = await Community.findById(communityId).select(
      "members",
    );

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

    next();
  } catch (error) {
    next(error);
  }
};

export const authorizePostUpdate = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid post ID.",
      });
    }

    const post = await Post.findById(id).select("author");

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

    next();
  } catch (error) {
    next(error);
  }
};
