import User from "../models/User.js";
import uploadToCloudinary from "../utils/cloudinaryUpload.js";
import deleteFromCloudinary from "../utils/cloudinaryDelete.js";

// Upload or replace profile avatar / cover image
export const uploadProfileImage = async (req, res, next) => {
  let uploadedImage;

  try {
    const { type } = req.params;

    const imageFields = {
      avatar: {
        url: "avatar",
        publicId: "avatarPublicId",
        folder: "avatars",
      },
      cover: {
        url: "coverImage",
        publicId: "coverImagePublicId",
        folder: "covers",
      },
    };

    const fields = imageFields[type];

    if (!fields) {
      return res.status(400).json({
        success: false,
        message: "Invalid image type.",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select an image.",
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    uploadedImage = await uploadToCloudinary(
      req.file.buffer,
      fields.folder,
    );

    const oldPublicId = user[fields.publicId];

    user[fields.url] = uploadedImage.url;
    user[fields.publicId] = uploadedImage.publicId;

    // Reset cover position when a new cover is uploaded
    if (type === "cover") {
      user.coverPosition = { x: 50, y: 50 };
    }

    await user.save();

    // Delete the previous image after successfully saving the new one
    if (oldPublicId) {
      try {
        await deleteFromCloudinary(oldPublicId);
      } catch (error) {
        console.error("Old image deletion failed:", error);
      }
    }

    res.status(200).json({
      success: true,
      message: "Image uploaded successfully.",
      image: {
        url: uploadedImage.url,
        publicId: uploadedImage.publicId,
      },
    });
  } catch (error) {
    // Clean up the newly uploaded image if database saving fails
    if (uploadedImage?.publicId) {
      try {
        await deleteFromCloudinary(uploadedImage.publicId);
      } catch (deleteError) {
        console.error("Image cleanup failed:", deleteError);
      }
    }

    next(error);
  }
};

// Remove profile avatar / cover image
export const deleteProfileImage = async (req, res, next) => {
  try {
    const { type } = req.params;

    const imageFields = {
      avatar: {
        url: "avatar",
        publicId: "avatarPublicId",
      },
      cover: {
        url: "coverImage",
        publicId: "coverImagePublicId",
      },
    };

    const fields = imageFields[type];

    if (!fields) {
      return res.status(400).json({
        success: false,
        message: "Invalid image type.",
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const oldPublicId = user[fields.publicId];

    user[fields.url] = "";
    user[fields.publicId] = "";

    // Reset cover position when cover is removed
    if (type === "cover") {
      user.coverPosition = { x: 50, y: 50 };
    }

    await user.save();

    if (oldPublicId) {
      try {
        await deleteFromCloudinary(oldPublicId);
      } catch (error) {
        console.error("Cloudinary image deletion failed:", error);
      }
    }

    res.status(200).json({
      success: true,
      message: "Image removed successfully.",
    });
  } catch (error) {
    next(error);
  }
};

// Save cover image crop position
export const updateCoverPosition = async (req, res, next) => {
  try {
    const { x, y } = req.body;

    if (
      typeof x !== "number" ||
      typeof y !== "number" ||
      !Number.isFinite(x) ||
      !Number.isFinite(y) ||
      x < 0 ||
      x > 100 ||
      y < 0 ||
      y > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid cover position. Values must be between 0 and 100.",
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (!user.coverImage) {
      return res.status(400).json({
        success: false,
        message: "Upload a cover image before adjusting its position.",
      });
    }

    user.coverPosition = { x, y };

    await user.save();

    res.status(200).json({
      success: true,
      message: "Cover position saved successfully.",
      coverPosition: user.coverPosition,
    });
  } catch (error) {
    next(error);
  }
};