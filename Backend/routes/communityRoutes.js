import express from "express";

import {
  createCommunity,
  getCommunities,
  getCommunityById,
  updateCommunity,
  deleteCommunity,
} from "../controllers/communityController.js";

import {
  joinCommunity,
  leaveCommunity,
  requestToJoinCommunity,
  getJoinRequests,
  approveJoinRequest,
  rejectJoinRequest,
  removeCommunityMember,
  promoteMember,
  demoteModerator,
} from "../controllers/communityMembershipController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// All community routes require authentication
router.use(protect);

// =====================================
// COMMUNITY CRUD
// =====================================

router.route("/")
  .get(getCommunities)
  .post(createCommunity);

router.route("/:id")
  .get(getCommunityById)
  .put(updateCommunity)
  .delete(deleteCommunity);

// =====================================
// COMMUNITY MEMBERSHIP
// =====================================

// Join / Leave
router.post("/:id/join", joinCommunity);
router.post("/:id/leave", leaveCommunity);

// Private community join requests
router.post("/:id/request-join", requestToJoinCommunity);
router.get("/:id/join-requests", getJoinRequests);
router.post("/:id/join-requests/:userId/approve", approveJoinRequest);
router.post("/:id/join-requests/:userId/reject", rejectJoinRequest);

// Member management
router.delete("/:id/members/:userId", removeCommunityMember);

// Moderator management
router.put("/:id/members/:userId/promote", promoteMember);
router.put("/:id/members/:userId/demote", demoteModerator);

export default router;