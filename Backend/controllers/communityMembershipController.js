import mongoose from "mongoose";
import Community from "../models/Community.js";

// =====================================
// HELPERS
// =====================================

const isValidObjectId = (id) =>
  mongoose.Types.ObjectId.isValid(id);

const validateCommunityId = (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    res.status(400).json({
      success: false,
      message: "Invalid community ID.",
    });

    return false;
  }

  return true;
};

const validateUserId = (userId, res) => {
  if (!isValidObjectId(userId)) {
    res.status(400).json({
      success: false,
      message: "Invalid user ID.",
    });

    return false;
  }

  return true;
};

const findCommunity = async (id) => {
  return Community.findById(id);
};

const isMember = (community, userId) =>
  community.members.some(
    (member) => member.user.toString() === userId.toString()
  );

const isOwnerOrModerator = (community, userId) => {
  const member = community.members.find(
    (item) => item.user.toString() === userId.toString()
  );

  return member && ["owner", "moderator"].includes(member.role);
};

// =====================================
// JOIN PUBLIC COMMUNITY
// =====================================

export const joinCommunity = async (req, res, next) => {
  try {
    if (!validateCommunityId(req, res)) return;

    const communityId = req.params.id;
    const userId = req.user._id;

    // Atomically add the user only if they are not already a member.
    const community = await Community.findOneAndUpdate(
      {
        _id: communityId,
        privacy: "public",
        "members.user": { $ne: userId },
      },
      {
        $push: {
          members: {
            user: userId,
            role: "member",
          },
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!community) {
      const existingCommunity = await findCommunity(communityId);

      if (!existingCommunity) {
        return res.status(404).json({
          success: false,
          message: "Community not found.",
        });
      }

      if (existingCommunity.privacy === "private") {
        return res.status(403).json({
          success: false,
          message: "This is a private community. Request to join instead.",
        });
      }

      return res.status(400).json({
        success: false,
        message: "You are already a member of this community.",
      });
    }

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
    if (!validateCommunityId(req, res)) return;

    const communityId = req.params.id;
    const userId = req.user._id;

    // Atomically remove the member, except when they are the owner.
    const community = await Community.findOneAndUpdate(
      {
        _id: communityId,
        owner: { $ne: userId },
        "members.user": userId,
      },
      {
        $pull: {
          members: {
            user: userId,
          },
        },
      },
      {
        new: true,
      }
    );

    if (!community) {
      const existingCommunity = await findCommunity(communityId);

      if (!existingCommunity) {
        return res.status(404).json({
          success: false,
          message: "Community not found.",
        });
      }

      if (existingCommunity.owner?.toString() === userId.toString()) {
        return res.status(403).json({
          success: false,
          message: "The community owner cannot leave their own community.",
        });
      }

      return res.status(400).json({
        success: false,
        message: "You are not a member of this community.",
      });
    }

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
    if (!validateCommunityId(req, res)) return;

    const communityId = req.params.id;
    const userId = req.user._id;

    // Atomically prevent duplicate requests and requests from members.
    const community = await Community.findOneAndUpdate(
      {
        _id: communityId,
        privacy: "private",
        "members.user": { $ne: userId },
        "joinRequests.user": { $ne: userId },
      },
      {
        $push: {
          joinRequests: {
            user: userId,
          },
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!community) {
      const existingCommunity = await findCommunity(communityId);

      if (!existingCommunity) {
        return res.status(404).json({
          success: false,
          message: "Community not found.",
        });
      }

      if (existingCommunity.privacy !== "private") {
        return res.status(400).json({
          success: false,
          message: "Join requests are only required for private communities.",
        });
      }

      if (isMember(existingCommunity, userId)) {
        return res.status(400).json({
          success: false,
          message: "You are already a member of this community.",
        });
      }

      return res.status(400).json({
        success: false,
        message: "You have already requested to join this community.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Join request submitted successfully.",
    });
  } catch (error) {
    next(error);
  }
};

// =====================================
// GET JOIN REQUESTS
// =====================================

export const getJoinRequests = async (req, res, next) => {
  try {
    if (!validateCommunityId(req, res)) return;

    const community = await Community.findById(req.params.id);

    if (!community) {
      return res.status(404).json({
        success: false,
        message: "Community not found.",
      });
    }

    // Verify authorization before populating user details.
    if (!isOwnerOrModerator(community, req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view join requests.",
      });
    }

    await community.populate(
      "joinRequests.user",
      "name username avatar"
    );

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
    if (!validateCommunityId(req, res)) return;

    const { userId } = req.params;

    if (!validateUserId(userId, res)) return;

    const communityId = req.params.id;
    const requesterId = req.user._id;

    const existingCommunity = await findCommunity(communityId);

    if (!existingCommunity) {
      return res.status(404).json({
        success: false,
        message: "Community not found.",
      });
    }

    if (!isOwnerOrModerator(existingCommunity, requesterId)) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to approve join requests.",
      });
    }

    // Atomically approve only if the request exists
    // and the target user is not already a member.
    const community = await Community.findOneAndUpdate(
      {
        _id: communityId,
        "joinRequests.user": userId,
        "members.user": { $ne: userId },
        members: {
          $elemMatch: {
            user: requesterId,
            role: { $in: ["owner", "moderator"] },
          },
        },
      },
      {
        $push: {
          members: {
            user: userId,
            role: "member",
          },
        },
        $pull: {
          joinRequests: {
            user: userId,
          },
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!community) {
      const latestCommunity = await findCommunity(communityId);

      if (!latestCommunity) {
        return res.status(404).json({
          success: false,
          message: "Community not found.",
        });
      }

      if (!isOwnerOrModerator(latestCommunity, requesterId)) {
        return res.status(403).json({
          success: false,
          message: "You are not authorized to approve join requests.",
        });
      }

      const requestExists = latestCommunity.joinRequests.some(
        (request) => request.user.toString() === userId
      );

      if (!requestExists) {
        return res.status(404).json({
          success: false,
          message: "Join request not found.",
        });
      }

      if (isMember(latestCommunity, userId)) {
        // Clean up a stale request if the user is already a member.
        await Community.updateOne(
          {
            _id: communityId,
          },
          {
            $pull: {
              joinRequests: {
                user: userId,
              },
            },
          }
        );

        return res.status(400).json({
          success: false,
          message: "This user is already a community member.",
        });
      }

      return res.status(404).json({
        success: false,
        message: "Join request not found.",
      });
    }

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
    if (!validateCommunityId(req, res)) return;

    const { userId } = req.params;

    if (!validateUserId(userId, res)) return;

    const communityId = req.params.id;
    const requesterId = req.user._id;

    const existingCommunity = await findCommunity(communityId);

    if (!existingCommunity) {
      return res.status(404).json({
        success: false,
        message: "Community not found.",
      });
    }

    if (!isOwnerOrModerator(existingCommunity, requesterId)) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to reject join requests.",
      });
    }

    // Atomically remove the request only if it still exists
    // and the requester still has permission.
    const community = await Community.findOneAndUpdate(
      {
        _id: communityId,
        "joinRequests.user": userId,
        members: {
          $elemMatch: {
            user: requesterId,
            role: { $in: ["owner", "moderator"] },
          },
        },
      },
      {
        $pull: {
          joinRequests: {
            user: userId,
          },
        },
      },
      {
        new: true,
      }
    );

    if (!community) {
      const latestCommunity = await findCommunity(communityId);

      if (!latestCommunity) {
        return res.status(404).json({
          success: false,
          message: "Community not found.",
        });
      }

      if (!isOwnerOrModerator(latestCommunity, requesterId)) {
        return res.status(403).json({
          success: false,
          message: "You are not authorized to reject join requests.",
        });
      }

      return res.status(404).json({
        success: false,
        message: "Join request not found.",
      });
    }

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
    if (!validateCommunityId(req, res)) return;

    const { userId } = req.params;

    if (!validateUserId(userId, res)) return;

    const communityId = req.params.id;
    const requesterId = req.user._id;

    const existingCommunity = await findCommunity(communityId);

    if (!existingCommunity) {
      return res.status(404).json({
        success: false,
        message: "Community not found.",
      });
    }

    const targetMember = existingCommunity.members.find(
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

    const requester = existingCommunity.members.find(
      (member) => member.user.toString() === requesterId.toString()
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

    // Recheck permissions atomically during the update.
    // Owners can remove moderators or members.
    // Moderators can remove members only.
    const community = await Community.findOneAndUpdate(
      {
        _id: communityId,
        $or: [
          {
            owner: requesterId,
            members: {
              $elemMatch: {
                user: userId,
                role: { $in: ["member", "moderator"] },
              },
            },
          },
          {
            members: {
              $all: [
                {
                  $elemMatch: {
                    user: requesterId,
                    role: "moderator",
                  },
                },
                {
                  $elemMatch: {
                    user: userId,
                    role: "member",
                  },
                },
              ],
            },
          },
        ],
      },
      {
        $pull: {
          members: {
            user: userId,
          },
          joinRequests: {
            user: userId,
          },
        },
      },
      {
        new: true,
      }
    );

    if (!community) {
      const latestCommunity = await findCommunity(communityId);

      if (!latestCommunity) {
        return res.status(404).json({
          success: false,
          message: "Community not found.",
        });
      }

      const latestTarget = latestCommunity.members.find(
        (member) => member.user.toString() === userId
      );

      if (!latestTarget) {
        return res.status(404).json({
          success: false,
          message: "Community member not found.",
        });
      }

      if (latestTarget.role === "owner") {
        return res.status(403).json({
          success: false,
          message: "The community owner cannot be removed.",
        });
      }

      const latestRequester = latestCommunity.members.find(
        (member) =>
          member.user.toString() === requesterId.toString()
      );

      if (
        !latestRequester ||
        !["owner", "moderator"].includes(latestRequester.role)
      ) {
        return res.status(403).json({
          success: false,
          message: "You are not authorized to remove members.",
        });
      }

      if (
        latestRequester.role === "moderator" &&
        latestTarget.role === "moderator"
      ) {
        return res.status(403).json({
          success: false,
          message: "Moderators cannot remove other moderators.",
        });
      }

      return res.status(409).json({
        success: false,
        message: "The membership changed. Please try again.",
      });
    }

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
    if (!validateCommunityId(req, res)) return;

    const { userId } = req.params;

    if (!validateUserId(userId, res)) return;

    const communityId = req.params.id;
    const requesterId = req.user._id;

    const community = await Community.findOneAndUpdate(
      {
        _id: communityId,
        owner: requesterId,
        members: {
          $elemMatch: {
            user: userId,
            role: "member",
          },
        },
      },
      {
        $set: {
          "members.$.role": "moderator",
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!community) {
      const existingCommunity = await findCommunity(communityId);

      if (!existingCommunity) {
        return res.status(404).json({
          success: false,
          message: "Community not found.",
        });
      }

      if (existingCommunity.owner?.toString() !== requesterId.toString()) {
        return res.status(403).json({
          success: false,
          message: "Only the community owner can appoint moderators.",
        });
      }

      const member = existingCommunity.members.find(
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

      return res.status(409).json({
        success: false,
        message: "The membership changed. Please try again.",
      });
    }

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
    if (!validateCommunityId(req, res)) return;

    const { userId } = req.params;

    if (!validateUserId(userId, res)) return;

    const communityId = req.params.id;
    const requesterId = req.user._id;

    const community = await Community.findOneAndUpdate(
      {
        _id: communityId,
        owner: requesterId,
        members: {
          $elemMatch: {
            user: userId,
            role: "moderator",
          },
        },
      },
      {
        $set: {
          "members.$.role": "member",
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!community) {
      const existingCommunity = await findCommunity(communityId);

      if (!existingCommunity) {
        return res.status(404).json({
          success: false,
          message: "Community not found.",
        });
      }

      if (existingCommunity.owner?.toString() !== requesterId.toString()) {
        return res.status(403).json({
          success: false,
          message: "Only the community owner can remove moderator privileges.",
        });
      }

      return res.status(404).json({
        success: false,
        message: "Moderator not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Moderator privileges removed successfully.",
    });
  } catch (error) {
    next(error);
  }
};