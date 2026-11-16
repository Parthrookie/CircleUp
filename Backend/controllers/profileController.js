import User from "../models/User.js";

// Format profile data for the frontend
const formatProfile = (user) => ({
  id: user._id,
  name: user.name,
  username: user.username ? `@${user.username}` : "",
  email: user.email,
  bio: user.bio,
  location: user.location,
  avatarImage: user.avatar,
  coverImage: user.coverImage,
  coverPosition: user.coverPosition || { x: 50, y: 50 },
  interests: user.interests,
  createdAt: user.createdAt,
});

// GET /api/profile
export const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      profile: formatProfile(user),
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/profile
export const updateProfile = async (req, res, next) => {
  try {
    const {
      name,
      username,
      bio,
      location,
      avatarImage,
      coverImage,
      interests,
    } = req.body;

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Update name
    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Name cannot be empty",
        });
      }

      user.name = name.trim();
    }

    // Update username
    if (username !== undefined) {
      const normalizedUsername = username
        .trim()
        .replace(/^@/, "")
        .toLowerCase();

      if (
        normalizedUsername &&
        !/^[a-z0-9_]{3,30}$/.test(normalizedUsername)
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Username must be 3–30 characters and contain only letters, numbers, and underscores",
        });
      }

      user.username = normalizedUsername || undefined;
    }

    // Update bio
    if (bio !== undefined) {
      if (typeof bio !== "string" || bio.length > 250) {
        return res.status(400).json({
          success: false,
          message: "Bio must not exceed 250 characters",
        });
      }

      user.bio = bio.trim();
    }

    // Update location
    if (location !== undefined) {
      if (typeof location !== "string" || location.length > 100) {
        return res.status(400).json({
          success: false,
          message: "Location must not exceed 100 characters",
        });
      }

      user.location = location.trim();
    }

    // Update profile picture
    if (avatarImage !== undefined) {
      if (typeof avatarImage !== "string") {
        return res.status(400).json({
          success: false,
          message: "Invalid profile image",
        });
      }

      user.avatar = avatarImage;
    }

    // Update cover image
    if (coverImage !== undefined) {
      if (typeof coverImage !== "string") {
        return res.status(400).json({
          success: false,
          message: "Invalid cover image",
        });
      }

      user.coverImage = coverImage;
    }

    // Update interests
    if (interests !== undefined) {
      if (!Array.isArray(interests)) {
        return res.status(400).json({
          success: false,
          message: "Interests must be an array",
        });
      }

      user.interests = interests;
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      profile: formatProfile(user),
    });
  } catch (error) {
    // Handle duplicate usernames
    if (error.code === 11000 && error.keyPattern?.username) {
      return res.status(409).json({
        success: false,
        message: "This username is already taken",
      });
    }

    next(error);
  }
};