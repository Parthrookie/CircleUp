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

const createHttpError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// =====================================
// VOTE ON POLL
// =====================================

export const voteOnPoll = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { id } = req.params;
    const { optionIds } = req.body;
    const userId = req.user._id;

    let pollResults;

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

    const uniqueOptionIds = [...new Set(optionIds.map(String))];

    if (uniqueOptionIds.length !== optionIds.length) {
      return res.status(400).json({
        success: false,
        message: "Duplicate poll options are not allowed.",
      });
    }

    await session.withTransaction(async () => {
      const post = await Post.findById(id).session(session);

      if (!post) {
        throw createHttpError(404, "Post not found.");
      }

      if (post.type !== "poll" || !post.poll) {
        throw createHttpError(
          400,
          "This post does not contain a poll."
        );
      }

      const community = await Community.findById(
        post.community
      ).session(session);

      if (!community) {
        throw createHttpError(404, "Community not found.");
      }

      if (
        community.privacy === "private" &&
        !isCommunityMember(community, userId)
      ) {
        throw createHttpError(
          403,
          "You must be a community member to vote in this poll."
        );
      }

      if (
        post.poll.expiresAt &&
        new Date() >= post.poll.expiresAt
      ) {
        throw createHttpError(400, "This poll has expired.");
      }

      if (
        !post.poll.allowMultipleVotes &&
        uniqueOptionIds.length !== 1
      ) {
        throw createHttpError(
          400,
          "You can select only one option in this poll."
        );
      }

      if (uniqueOptionIds.length > post.poll.options.length) {
        throw createHttpError(400, "Too many options selected.");
      }

      const selectedOptions = post.poll.options.filter(
        (option) =>
          uniqueOptionIds.includes(option._id.toString())
      );

      if (selectedOptions.length !== uniqueOptionIds.length) {
        throw createHttpError(
          400,
          "One or more selected options do not belong to this poll."
        );
      }

      // Remove previous selections.
      post.poll.options.forEach((option) => {
        option.votes = option.votes.filter(
          (voterId) =>
            voterId.toString() !== userId.toString()
        );
      });

      // Apply the new selections.
      selectedOptions.forEach((option) => {
        option.votes.addToSet(userId);
      });

      await post.save({ session });

      pollResults = getPollResults(post.poll, userId);
    });

    return res.status(200).json({
      success: true,
      message: "Your vote has been submitted.",
      poll: pollResults,
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    return handleError(res, error, "Failed to submit your vote.");
  } finally {
    await session.endSession();
  }
};

// =====================================
// WITHDRAW VOTE
// =====================================

export const removePollVote = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { id } = req.params;
    const userId = req.user._id;

    let pollResults;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid post ID.",
      });
    }

    await session.withTransaction(async () => {
      const post = await Post.findById(id).session(session);

      if (!post) {
        throw createHttpError(404, "Post not found.");
      }

      if (post.type !== "poll" || !post.poll) {
        throw createHttpError(
          400,
          "This post does not contain a poll."
        );
      }

      const community = await Community.findById(
        post.community
      ).session(session);

      if (!community) {
        throw createHttpError(404, "Community not found.");
      }

      if (
        community.privacy === "private" &&
        !isCommunityMember(community, userId)
      ) {
        throw createHttpError(
          403,
          "You must be a community member to manage your vote."
        );
      }

      if (
        post.poll.expiresAt &&
        new Date() >= post.poll.expiresAt
      ) {
        throw createHttpError(
          400,
          "You cannot withdraw your vote after this poll expires."
        );
      }

      post.poll.options.forEach((option) => {
        option.votes = option.votes.filter(
          (voterId) =>
            voterId.toString() !== userId.toString()
        );
      });

      await post.save({ session });

      pollResults = getPollResults(post.poll, userId);
    });

    return res.status(200).json({
      success: true,
      message: "Your vote has been withdrawn.",
      poll: pollResults,
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    return handleError(res, error, "Failed to withdraw your vote.");
  } finally {
    await session.endSession();
  }
};