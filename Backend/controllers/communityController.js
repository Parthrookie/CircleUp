import mongoose from "mongoose";
import Community, {
  COMMUNITY_CATEGORIES,
  COMMUNITY_ICONS,
  COMMUNITY_BANNERS,
} from "../models/Community.js";

import Post from "../models/Post.js";
import Comment from "../models/Comment.js";
import Bookmark from "../models/Bookmark.js";
import deleteFromCloudinary from "../utils/cloudinaryDelete.js";

// =====================================
// HELPERS
// =====================================

const generateSlug = (name) => {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
};

const generateUniqueSlug = async (name) => {
  const baseSlug = generateSlug(name);
  let slug = baseSlug;
  let count = 1;

  while (await Community.exists({ slug })) {
    slug = `${baseSlug}-${count}`;
    count++;
  }

  return slug;
};

const isValidObjectId = (id) => {
  return mongoose.Types.ObjectId.isValid(id);
};

const populateCommunity = (query) =>
  query
    .populate("owner", "name username avatar")
    .populate("members.user", "name username avatar");

const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// =====================================
// COMMUNITY VALIDATION
// =====================================

const validateCommunityData = (data) => {
  const {
    name,
    category,
    description,
    icon,
    banner,
    rules,
    privacy,
  } = data;

  if (name !== undefined) {
    if (typeof name !== "string" || !name.trim()) {
      return "Community name is required.";
    }

    const trimmedName = name.trim();

    if (trimmedName.length < 3 || trimmedName.length > 40) {
      return "Community name must be between 3 and 40 characters.";
    }
  }

  if (category !== undefined) {
    if (
      typeof category !== "string" ||
      !COMMUNITY_CATEGORIES.includes(category.trim())
    ) {
      return "Please select a valid community category.";
    }
  }

  if (description !== undefined) {
    if (typeof description !== "string") {
      return "Community description must be text.";
    }

    const trimmedDescription = description.trim();

    if (
      trimmedDescription.length < 10 ||
      trimmedDescription.length > 300
    ) {
      return "Community description must be between 10 and 300 characters.";
    }
  }

  if (icon !== undefined && !COMMUNITY_ICONS.includes(icon)) {
    return "Please select a valid community icon.";
  }

  if (banner !== undefined && !COMMUNITY_BANNERS.includes(banner)) {
    return "Please select a valid community banner.";
  }

  if (privacy !== undefined && !["public", "private"].includes(privacy)) {
    return "Invalid community privacy setting.";
  }

  if (rules !== undefined) {
    if (!Array.isArray(rules)) {
      return "Community rules must be an array.";
    }

    if (rules.length > 10) {
      return "A community cannot have more than 10 rules.";
    }

    for (const rule of rules) {
      if (typeof rule !== "string") {
        return "Each community rule must be text.";
      }

      if (rule.trim().length > 120) {
        return "Each community rule cannot exceed 120 characters.";
      }
    }
  }

  return null;
};

// =====================================
// CREATE COMMUNITY
// =====================================

export const createCommunity = async (req, res, next) => {
  try {
    const {
      name,
      category,
      description,
      icon,
      color,
      banner,
      rules,
      privacy,
    } = req.body;

    const validationError = validateCommunityData({
      name,
      category,
      description,
      icon,
      banner,
      rules,
      privacy,
    });

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    if (color !== undefined) {
      if (typeof color !== "string" || color.length > 50) {
        return res.status(400).json({
          success: false,
          message: "Invalid community color.",
        });
      }
    }

    const slug = await generateUniqueSlug(name);

    const community = await Community.create({
      name: name.trim(),
      slug,
      category: category.trim(),
      description: description.trim(),
      icon: icon || "🌐",
      color: color || "#635bdb",
      banner: banner || COMMUNITY_BANNERS[0],
      rules: (rules || []).map((rule) => rule.trim()),
      privacy: privacy || "public",

      owner: req.user._id,

      members: [
        {
          user: req.user._id,
          role: "owner",
        },
      ],
    });

    const populatedCommunity = await populateCommunity(
      Community.findById(community._id)
    );

    return res.status(201).json({
      success: true,
      message: "Community created successfully.",
      community: populatedCommunity,
    });
  } catch (error) {
    next(error);
  }
};

// =====================================
// GET ALL COMMUNITIES
// =====================================

export const getCommunities = async (req, res, next) => {
  try {
    const { search, category, mine } = req.query;

    const filter = {};

    if (mine === "true") {
      filter["members.user"] = req.user._id;
    }

    if (category) {
      if (!COMMUNITY_CATEGORIES.includes(category)) {
        return res.status(400).json({
          success: false,
          message: "Invalid community category.",
        });
      }

      filter.category = category;
    }

    if (search !== undefined) {
      if (typeof search !== "string" || search.length > 100) {
        return res.status(400).json({
          success: false,
          message: "Search query cannot exceed 100 characters.",
        });
      }

      if (search.trim()) {
        filter.name = {
          $regex: escapeRegex(search.trim()),
          $options: "i",
        };
      }
    }

    const communities = await Community.find(filter)
      .populate("owner", "name username avatar")
      .sort({ createdAt: -1 });

    const formattedCommunities = await Promise.all(
      communities.map(async (community) => {
        const userId = req.user._id.toString();

        const memberCount = community.members.length;

        const currentMember = community.members.find(
          (member) => member.user.toString() === userId,
        );

        const isJoined = Boolean(currentMember);

        const isOwner =
          community.owner._id.toString() === userId;

        const hasRequestedToJoin = community.joinRequests.some(
          (request) => request.user.toString() === userId,
        );

        if (community.privacy === "public" || isJoined) {
          await community.populate({
            path: "members.user",
            select: "name username avatar",
          });
        }

        const communityData = community.toObject();

        communityData.memberCount = memberCount;
        communityData.isJoined = isJoined;
        communityData.isOwner = isOwner;
        communityData.currentUserRole = currentMember?.role ?? null;
        communityData.hasRequestedToJoin = hasRequestedToJoin;

        communityData.joinRequests = [];

        if (community.privacy === "private" && !isJoined) {
          communityData.members = [];
          communityData.pinnedPosts = [];
        }

        return communityData;
      }),
    );

    return res.status(200).json({
      success: true,
      count: formattedCommunities.length,
      communities: formattedCommunities,
    });
  } catch (error) {
    next(error);
  }
};

// =====================================
// GET SINGLE COMMUNITY
// =====================================

export const getCommunityById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid community ID.",
      });
    }

    const community = await Community.findById(id).populate(
      "owner",
      "name username avatar",
    );

    if (!community) {
      return res.status(404).json({
        success: false,
        message: "Community not found.",
      });
    }

    const userId = req.user._id.toString();

    const currentMember = community.members.find(
      (member) => member.user.toString() === userId,
    );

    const isOwner =
      community.owner?._id?.toString() === userId;

    const isJoined = Boolean(currentMember || isOwner);

    const hasRequestedToJoin = community.joinRequests.some(
      (request) => request.user.toString() === userId,
    );

    if (community.privacy === "public" || isJoined) {
      await community.populate({
        path: "members.user",
        select: "name username avatar",
      });
    }

    const communityData = community.toObject();

    communityData.memberCount = community.members.length;
    communityData.isJoined = isJoined;
    communityData.isOwner = isOwner;
    communityData.currentUserRole =
      currentMember?.role ?? (isOwner ? "owner" : null);

    communityData.hasRequestedToJoin = hasRequestedToJoin;

    communityData.joinRequests = [];

    if (community.privacy === "private" && !isJoined) {
      communityData.members = [];
      communityData.pinnedPosts = [];
    }

    return res.status(200).json({
      success: true,
      community: communityData,
    });
  } catch (error) {
    next(error);
  }
};

// =====================================
// UPDATE COMMUNITY
// =====================================

export const updateCommunity = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid community ID.",
      });
    }

    const community = await Community.findById(id);

    if (!community) {
      return res.status(404).json({
        success: false,
        message: "Community not found.",
      });
    }

    if (community.owner?.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Only the community owner can update this community.",
      });
    }

    const allowedFields = [
      "name",
      "category",
      "description",
      "icon",
      "color",
      "banner",
      "rules",
      "privacy",
    ];

    const updateData = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    }

    const validationError = validateCommunityData(updateData);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    if (updateData.color !== undefined) {
      if (
        typeof updateData.color !== "string" ||
        updateData.color.length > 50
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid community color.",
        });
      }
    }

    for (const field of allowedFields) {
      if (updateData[field] !== undefined) {
        community[field] = updateData[field];
      }
    }

    if (updateData.name !== undefined) {
      community.name = updateData.name.trim();
    }

    if (updateData.category !== undefined) {
      community.category = updateData.category.trim();
    }

    if (updateData.description !== undefined) {
      community.description = updateData.description.trim();
    }

    if (updateData.rules !== undefined) {
      community.rules = updateData.rules.map((rule) => rule.trim());
    }

    await community.save();

    const updatedCommunity = await populateCommunity(
      Community.findById(community._id)
    );

    return res.status(200).json({
      success: true,
      message: "Community updated successfully.",
      community: updatedCommunity,
    });
  } catch (error) {
    next(error);
  }
};

// =====================================
// DELETE COMMUNITY
// =====================================

export const deleteCommunity = async (req, res, next) => {
  const session = await mongoose.startSession();

  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid community ID.",
      });
    }

    let mediaToDelete = [];

    await session.withTransaction(async () => {
      const community = await Community.findById(id).session(session);

      if (!community) {
        const error = new Error("Community not found.");
        error.statusCode = 404;
        throw error;
      }

      if (community.owner?.toString() !== req.user._id.toString()) {
        const error = new Error(
          "Only the community owner can delete this community."
        );
        error.statusCode = 403;
        throw error;
      }

      const posts = await Post.find({
        community: community._id,
      })
        .select("_id media")
        .session(session);

      const postIds = posts.map((post) => post._id);

      mediaToDelete = posts.flatMap((post) =>
        (post.media || []).map((item) => ({
          publicId: item.publicId,
          type: item.type,
        }))
      );

      if (postIds.length > 0) {
        await Comment.deleteMany({
          post: { $in: postIds },
        }).session(session);

        await Bookmark.deleteMany({
          post: { $in: postIds },
        }).session(session);

        await Post.deleteMany({
          _id: { $in: postIds },
        }).session(session);
      }

      await Community.deleteOne({
        _id: community._id,
      }).session(session);
    });

    if (mediaToDelete.length > 0) {
      const results = await Promise.allSettled(
        mediaToDelete.map((item) =>
          deleteFromCloudinary(item.publicId, item.type)
        )
      );

      results.forEach((result) => {
        if (result.status === "rejected") {
          console.error(
            "Cloudinary media cleanup failed:",
            result.reason
          );
        }
      });
    }

    return res.status(200).json({
      success: true,
      message: "Community and its content deleted successfully.",
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    next(error);
  } finally {
    await session.endSession();
  }
};