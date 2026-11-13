import mongoose from "mongoose";
import Community from "../models/Community.js";

// =====================================
// HELPERS
// =====================================

const isValidObjectId = (id) =>
  mongoose.Types.ObjectId.isValid(id);

const findCommunity = async (id) => {
  if (!isValidObjectId(id)) {
    return null;
  }

  return Community.findById(id);
};

const isMember = (community, userId) =>
  community.members.some(
    (member) => member.user.toString() === userId.toString()
  );

// =====================================
// JOIN PUBLIC COMMUNITY
// =====================================

export const joinCommunity = async (req, res, next) => {
  try {
    const community = await findCommunity(req.params.id);

    if (!community) {
      return res.status(404).json({
        success: false,
        message: "Community not found.",
      });
    }

    if (community.privacy === "private") {
      return res.status(403).json({
        success: false,
        message: "This is a private community. Request to join instead.",
      });
    }

    if (isMember(community, req.user._id)) {
      return res.status(400).json({
        success: false,
        message: "You are already a member of this community.",
      });
    }

    community.members.push({
      user: req.user._id,
      role: "member",
    });

    await community.save();

    return res.status(200).json({
      success: true,
      message: "You joined the community successfully.",
      memberCount: community.members.length,
    });
  } catch (error) {
    next(error);
  }
};

// =====================================
// LEAVE COMMUNITY
// =====================================

export const leaveCommunity = async (req, res, next) => {
  try {
    const community = await findCommunity(req.params.id);

    if (!community) {
      return res.status(404).json({
        success: false,
        message: "Community not found.",
      });
    }

    if (community.owner?.toString() === req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "The community owner cannot leave their own community.",
      });
    }

    if (!isMember(community, req.user._id)) {
      return res.status(400).json({
        success: false,
        message: "You are not a member of this community.",
      });
    }

    community.members = community.members.filter(
      (member) =>
        member.user.toString() !== req.user._id.toString()
    );

    await community.save();

    return res.status(200).json({
      success: true,
      message: "You left the community successfully.",
      memberCount: community.members.length,
    });
  } catch (error) {
    next(error);
  }
};

// =====================================
// REQUEST TO JOIN PRIVATE COMMUNITY
// =====================================

export const requestToJoinCommunity = async (req, res, next) => {
  try {
    const community = await findCommunity(req.params.id);

    if (!community) {
      return res.status(404).json({
        success: false,
        message: "Community not found.",
      });
    }

    if (community.privacy !== "private") {
      return res.status(400).json({
        success: false,
        message: "Join requests are only required for private communities.",
      });
    }

    if (isMember(community, req.user._id)) {
      return res.status(400).json({
        success: false,
        message: "You are already a member of this community.",
      });
    }

    const existingRequest = community.joinRequests.some(
      (request) =>
        request.user.toString() === req.user._id.toString()
    );

    if (existingRequest) {
      return res.status(400).json({
        success: false,
        message: "You have already requested to join this community.",
      });
    }

    community.joinRequests.push({
      user: req.user._id,
    });

    await community.save();

    return res.status(200).json({
      success: true,
      message: "Join request submitted successfully.",
    });
  } catch (error) {
    next(error);
  }
};

// =====================================
// HELPER: CHECK OWNER OR MODERATOR
// =====================================

const isOwnerOrModerator = (community, userId) => {
  const member = community.members.find(
    (item) => item.user.toString() === userId.toString()
  );

  return member && ["owner", "moderator"].includes(member.role);
};

// =====================================
// GET JOIN REQUESTS
// =====================================

export const getJoinRequests = async (req, res, next) => {
  try {
    const community = await Community.findById(req.params.id)
      .populate("joinRequests.user", "name username avatar");

    if (!community) {
      return res.status(404).json({
        success: false,
        message: "Community not found.",
      });
    }

    if (!isOwnerOrModerator(community, req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view join requests.",
      });
    }

    return res.status(200).json({
      success: true,
      count: community.joinRequests.length,
      joinRequests: community.joinRequests,
    });
  } catch (error) {
    next(error);
  }
};

// =====================================
// APPROVE JOIN REQUEST
// =====================================

export const approveJoinRequest = async (req, res, next) => {
  try {
    const { userId } = req.params;

    if (!isValidObjectId(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    const community = await findCommunity(req.params.id);

    if (!community) {
      return res.status(404).json({
        success: false,
        message: "Community not found.",
      });
    }

    if (!isOwnerOrModerator(community, req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to approve join requests.",
      });
    }

    const requestIndex = community.joinRequests.findIndex(
      (request) => request.user.toString() === userId
    );

    if (requestIndex === -1) {
      return res.status(404).json({
        success: false,
        message: "Join request not found.",
      });
    }

    if (isMember(community, userId)) {
      community.joinRequests.splice(requestIndex, 1);
      await community.save();

      return res.status(400).json({
        success: false,
        message: "This user is already a community member.",
      });
    }

    community.members.push({
      user: userId,
      role: "member",
    });

    community.joinRequests.splice(requestIndex, 1);

    await community.save();

    return res.status(200).json({
      success: true,
      message: "Join request approved successfully.",
      memberCount: community.members.length,
    });
  } catch (error) {
    next(error);
  }
};

// =====================================
// REJECT JOIN REQUEST
// =====================================

export const rejectJoinRequest = async (req, res, next) => {
  try {
    const { userId } = req.params;

    if (!isValidObjectId(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    const community = await findCommunity(req.params.id);

    if (!community) {
      return res.status(404).json({
        success: false,
        message: "Community not found.",
      });
    }

    if (!isOwnerOrModerator(community, req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to reject join requests.",
      });
    }

    const requestIndex = community.joinRequests.findIndex(
      (request) => request.user.toString() === userId
    );

    if (requestIndex === -1) {
      return res.status(404).json({
        success: false,
        message: "Join request not found.",
      });
    }

    community.joinRequests.splice(requestIndex, 1);

    await community.save();

    return res.status(200).json({
      success: true,
      message: "Join request rejected successfully.",
    });
  } catch (error) {
    next(error);
  }
};

// =====================================
// REMOVE COMMUNITY MEMBER
// =====================================

export const removeCommunityMember = async (req, res, next) => {
  try {
    const { userId } = req.params;

    if (!isValidObjectId(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    const community = await findCommunity(req.params.id);

    if (!community) {
      return res.status(404).json({
        success: false,
        message: "Community not found.",
      });
    }

    const requesterId = req.user._id.toString();
    const targetMember = community.members.find(
      (member) => member.user.toString() === userId
    );

    if (!targetMember) {
      return res.status(404).json({
        success: false,
        message: "Community member not found.",
      });
    }

    if (targetMember.role === "owner") {
      return res.status(403).json({
        success: false,
        message: "The community owner cannot be removed.",
      });
    }

    const requester = community.members.find(
      (member) => member.user.toString() === requesterId
    );

    if (!requester || !["owner", "moderator"].includes(requester.role)) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to remove members.",
      });
    }

    if (
      requester.role === "moderator" &&
      targetMember.role === "moderator"
    ) {
      return res.status(403).json({
        success: false,
        message: "Moderators cannot remove other moderators.",
      });
    }

    community.members = community.members.filter(
      (member) => member.user.toString() !== userId
    );

    await community.save();

    return res.status(200).json({
      success: true,
      message: "Member removed successfully.",
      memberCount: community.members.length,
    });
  } catch (error) {
    next(error);
  }
};

// =====================================
// PROMOTE MEMBER TO MODERATOR
// =====================================

export const promoteMember = async (req, res, next) => {
  try {
    const { userId } = req.params;

    if (!isValidObjectId(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    const community = await findCommunity(req.params.id);

    if (!community) {
      return res.status(404).json({
        success: false,
        message: "Community not found.",
      });
    }

    if (community.owner?.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Only the community owner can appoint moderators.",
      });
    }

    const member = community.members.find(
      (item) => item.user.toString() === userId
    );

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Community member not found.",
      });
    }

    if (member.role === "owner") {
      return res.status(400).json({
        success: false,
        message: "The owner cannot be promoted.",
      });
    }

    if (member.role === "moderator") {
      return res.status(400).json({
        success: false,
        message: "This user is already a moderator.",
      });
    }

    member.role = "moderator";

    await community.save();

    return res.status(200).json({
      success: true,
      message: "Member promoted to moderator successfully.",
    });
  } catch (error) {
    next(error);
  }
};

// =====================================
// DEMOTE MODERATOR
// =====================================

export const demoteModerator = async (req, res, next) => {
  try {
    const { userId } = req.params;

    if (!isValidObjectId(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    const community = await findCommunity(req.params.id);

    if (!community) {
      return res.status(404).json({
        success: false,
        message: "Community not found.",
      });
    }

    if (community.owner?.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Only the community owner can remove moderator privileges.",
      });
    }

    const member = community.members.find(
      (item) => item.user.toString() === userId
    );

    if (!member || member.role !== "moderator") {
      return res.status(404).json({
        success: false,
        message: "Moderator not found.",
      });
    }

    member.role = "member";

    await community.save();

    return res.status(200).json({
      success: true,
      message: "Moderator privileges removed successfully.",
    });
  } catch (error) {
    next(error);
  }
};