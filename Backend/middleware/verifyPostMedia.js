import cloudinary from "../config/cloudinary.js";
import Post from "../models/Post.js";
import { cleanupUploadedMedia } from "../utils/mediaCleanup.js";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB
const MAX_VIDEO_SIZE = 100 * 1024 * 1024; // 100 MB

const IMAGE_FORMATS = ["jpg", "jpeg", "png", "webp", "gif"];
const VIDEO_FORMATS = ["mp4", "mov", "webm"];

const failVerification = async (req, res, status, message) => {
  await cleanupUploadedMedia(req);

  return res.status(status).json({
    success: false,
    message,
  });
};

export const verifyPostMedia = async (req, res, next) => {
  req.uploadedMedia = [];

  try {
    const media = req.body?.media ?? [];

    if (!Array.isArray(media)) {
      return failVerification(
        req,
        res,
        400,
        "Invalid media data."
      );
    }

    if (media.length === 0) {
      req.body.media = [];
      return next();
    }

    if (media.length > 10) {
      return failVerification(
        req,
        res,
        400,
        "Maximum 10 images are allowed."
      );
    }

    // Validate submitted media objects.
    if (
      !media.every(
        (item) =>
          item &&
          typeof item.publicId === "string" &&
          item.publicId.trim() &&
          ["image", "video"].includes(item.type)
      )
    ) {
      return failVerification(
        req,
        res,
        400,
        "Invalid media information."
      );
    }

    const types = media.map((item) => item.type);

    const hasImages = types.includes("image");
    const hasVideos = types.includes("video");

    if (hasImages && hasVideos) {
      return failVerification(
        req,
        res,
        400,
        "Images and videos cannot be mixed."
      );
    }

    if (hasVideos && media.length !== 1) {
      return failVerification(
        req,
        res,
        400,
        "Only one video is allowed per post."
      );
    }

    // Prevent duplicate assets in the same request.
    const publicIds = media.map((item) => item.publicId);

    if (new Set(publicIds).size !== publicIds.length) {
      return failVerification(
        req,
        res,
        400,
        "Duplicate media files are not allowed."
      );
    }

    const expectedFolder =
      `circleup/post-uploads/${req.user._id}`;

    const verifiedMedia = [];

    for (const item of media) {
      // Fetch actual asset information from Cloudinary.
      const resource = await cloudinary.api.resource(
        item.publicId,
        {
          resource_type: item.type,
        }
      );

      // Confirm that this asset belongs to the current user.
      if (resource.asset_folder !== expectedFolder) {
        return failVerification(
          req,
          res,
          403,
          "You are not authorized to use this media."
        );
      }

      // Ensure the actual Cloudinary resource type matches.
      if (resource.resource_type !== item.type) {
        return failVerification(
          req,
          res,
          400,
          "Media resource type does not match."
        );
      }

      // Prevent reusing media already attached to another post.
      const existingPost = await Post.exists({
        "media.publicId": resource.public_id,
      });

      if (existingPost) {
        return failVerification(
          req,
          res,
          400,
          "This media has already been used."
        );
      }

      // Track only assets verified as belonging to this user.
      req.uploadedMedia.push({
        publicId: resource.public_id,
        type: item.type,
      });

      const allowedFormats =
        item.type === "image"
          ? IMAGE_FORMATS
          : VIDEO_FORMATS;

      const maxSize =
        item.type === "image"
          ? MAX_IMAGE_SIZE
          : MAX_VIDEO_SIZE;

      if (!allowedFormats.includes(resource.format)) {
        return failVerification(
          req,
          res,
          400,
          "Unsupported media format."
        );
      }

      if (resource.bytes > maxSize) {
        return failVerification(
          req,
          res,
          400,
          "Media file exceeds the allowed size."
        );
      }

      verifiedMedia.push({
        type: item.type,
        url: resource.secure_url,
        publicId: resource.public_id,
        format: resource.format,
        width: resource.width || 0,
        height: resource.height || 0,
        size: resource.bytes,
        duration: resource.duration || null,
        thumbnailUrl: "",
      });
    }

    // Replace browser-provided metadata with verified data.
    req.body.media = verifiedMedia;

    next();
  } catch (error) {
    console.error("Post media verification error:", error);

    return failVerification(
      req,
      res,
      400,
      "Unable to verify uploaded media."
    );
  }
};