import mongoose from "mongoose";
import Community from "../models/Community.js";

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

    if (!name?.trim() || !category?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Community name and category are required.",
      });
    }

    if (name.trim().length > 60) {
      return res.status(400).json({
        success: false,
        message: "Community name cannot exceed 60 characters.",
      });
    }

    if (
      privacy !== undefined &&
      !["public", "private"].includes(privacy)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid community privacy setting.",
      });
    }

    if (rules !== undefined && !Array.isArray(rules)) {
      return res.status(400).json({
        success: false,
        message: "Community rules must be an array.",
      });
    }

    const slug = await generateUniqueSlug(name);

    const community = await Community.create({
      name: name.trim(),
      slug,
      category: category.trim(),
      description: description || "",
      icon: icon || "🌐",
      color: color || "#635bdb",
      banner: banner || "",
      rules: rules || [],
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
      filter.category = category;
    }

    if (search?.trim()) {
      filter.name = {
        $regex: search.trim(),
        $options: "i",
      };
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

        // Populate members only when the community is public
        // or the current user is already a member.
        if (community.privacy === "public" || isJoined) {
          await community.populate({
            path: "members.user",
            select: "name username avatar",
          });
        }

        const communityData = community.toObject();

        // Always provide the actual member count.
        communityData.memberCount = memberCount;

        // Useful frontend status fields.
        communityData.isJoined = isJoined;
        communityData.isOwner = isOwner;
        communityData.currentUserRole = currentMember?.role ?? null;
        communityData.hasRequestedToJoin = hasRequestedToJoin;

        // Never expose join requests in the community listing.
        communityData.joinRequests = [];

        // Hide private community information from non-members.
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

    // Populate member information only when access is permitted.
    if (community.privacy === "public" || isJoined) {
      await community.populate({
        path: "members.user",
        select: "name username avatar",
      });
    }

    const communityData = community.toObject();

    // Include virtual information and current-user status.
    communityData.memberCount = community.members.length;
    communityData.isJoined = isJoined;
    communityData.isOwner = isOwner;
    communityData.currentUserRole =
      currentMember?.role ?? (isOwner ? "owner" : null);

    communityData.hasRequestedToJoin = hasRequestedToJoin;

    // Join requests are retrieved through the dedicated owner endpoint.
    communityData.joinRequests = [];

    // Hide private information from non-members.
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

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        community[field] = req.body[field];
      }
    }

    if (!community.name?.trim() || !community.category?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Community name and category are required.",
      });
    }

    if (
      community.privacy &&
      !["public", "private"].includes(community.privacy)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid community privacy setting.",
      });
    }

    if (!Array.isArray(community.rules)) {
      return res.status(400).json({
        success: false,
        message: "Community rules must be an array.",
      });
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
        message: "Only the community owner can delete this community.",
      });
    }

    await community.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Community deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};