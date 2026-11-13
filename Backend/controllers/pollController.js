import mongoose from "mongoose";
import Post from "../models/Post.js";
import Community from "../models/Community.js";

// =====================================
// HELPERS
// =====================================

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const isCommunityMember = (community, userId) => {
  return community.members.some(
    (member) => member.user.toString() === userId.toString()
  );
};

const getPollResults = (poll, currentUserId) => {
  const uniqueVoters = new Set();

  poll.options.forEach((option) => {
    option.votes.forEach((userId) => {
      uniqueVoters.add(userId.toString());
    });
  });

  const totalVotes = uniqueVoters.size;

  return {
    question: poll.question,
    allowMultipleVotes: poll.allowMultipleVotes,
    expiresAt: poll.expiresAt,
    isExpired: poll.expiresAt ? new Date() >= poll.expiresAt : false,
    totalVotes,
    selectedOptionIds: poll.options
      .filter((option) =>
        option.votes.some(
          (userId) => userId.toString() === currentUserId.toString()
        )
      )
      .map((option) => option._id),
    options: poll.options.map((option) => {
      const voteCount = option.votes.length;

      return {
        _id: option._id,
        text: option.text,
        voteCount,
        percentage:
          totalVotes === 0
            ? 0
            : Math.round((voteCount / totalVotes) * 100),
      };
    }),
  };
};

const handleError = (res, error, message) => {
  console.error(message, error);
  return res.status(500).json({
    success: false,
    message,
  });
};

// =====================================
// VOTE ON POLL
// =====================================

export const voteOnPoll = async (req, res) => {
  try {
    const { id } = req.params;
    const { optionIds } = req.body;
    const userId = req.user._id;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid post ID.",
      });
    }

    if (!Array.isArray(optionIds) || optionIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please select at least one poll option.",
      });
    }

    if (optionIds.some((optionId) => !isValidObjectId(optionId))) {
      return res.status(400).json({
        success: false,
        message: "One or more option IDs are invalid.",
      });
    }

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found.",
      });
    }

    if (post.type !== "poll" || !post.poll) {
      return res.status(400).json({
        success: false,
        message: "This post does not contain a poll.",
      });
    }

    const community = await Community.findById(post.community);

    if (!community) {
      return res.status(404).json({
        success: false,
        message: "Community not found.",
      });
    }

    if (
      community.privacy === "private" &&
      !isCommunityMember(community, userId)
    ) {
      return res.status(403).json({
        success: false,
        message: "You must be a community member to vote in this poll.",
      });
    }

    if (
      post.poll.expiresAt &&
      new Date() >= post.poll.expiresAt
    ) {
      return res.status(400).json({
        success: false,
        message: "This poll has expired.",
      });
    }

    const uniqueOptionIds = [...new Set(optionIds.map(String))];

    if (uniqueOptionIds.length !== optionIds.length) {
      return res.status(400).json({
        success: false,
        message: "Duplicate poll options are not allowed.",
      });
    }

    if (
      !post.poll.allowMultipleVotes &&
      uniqueOptionIds.length !== 1
    ) {
      return res.status(400).json({
        success: false,
        message: "You can select only one option in this poll.",
      });
    }

    if (uniqueOptionIds.length > post.poll.options.length) {
      return res.status(400).json({
        success: false,
        message: "Too many options selected.",
      });
    }

    const selectedOptions = post.poll.options.filter((option) =>
      uniqueOptionIds.includes(option._id.toString())
    );

    if (selectedOptions.length !== uniqueOptionIds.length) {
      return res.status(400).json({
        success: false,
        message: "One or more selected options do not belong to this poll.",
      });
    }

    // Remove the user's previous selections.
    post.poll.options.forEach((option) => {
      option.votes = option.votes.filter(
        (voterId) => voterId.toString() !== userId.toString()
      );
    });

    // Apply the new selections.
    selectedOptions.forEach((option) => {
      option.votes.addToSet(userId);
    });

    await post.save();

    return res.status(200).json({
      success: true,
      message: "Your vote has been submitted.",
      poll: getPollResults(post.poll, userId),
    });
  } catch (error) {
    return handleError(res, error, "Failed to submit your vote.");
  }
};

// =====================================
// WITHDRAW VOTE
// =====================================

export const removePollVote = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid post ID.",
      });
    }

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found.",
      });
    }

    if (post.type !== "poll" || !post.poll) {
      return res.status(400).json({
        success: false,
        message: "This post does not contain a poll.",
      });
    }

    const community = await Community.findById(post.community);

    if (!community) {
      return res.status(404).json({
        success: false,
        message: "Community not found.",
      });
    }

    if (
      community.privacy === "private" &&
      !isCommunityMember(community, userId)
    ) {
      return res.status(403).json({
        success: false,
        message: "You must be a community member to manage your vote.",
      });
    }

    if (
      post.poll.expiresAt &&
      new Date() >= post.poll.expiresAt
    ) {
      return res.status(400).json({
        success: false,
        message: "You cannot withdraw your vote after this poll expires.",
      });
    }

    post.poll.options.forEach((option) => {
      option.votes = option.votes.filter(
        (voterId) => voterId.toString() !== userId.toString()
      );
    });

    await post.save();

    return res.status(200).json({
      success: true,
      message: "Your vote has been withdrawn.",
      poll: getPollResults(post.poll, userId),
    });
  } catch (error) {
    return handleError(res, error, "Failed to withdraw your vote.");
  }
};