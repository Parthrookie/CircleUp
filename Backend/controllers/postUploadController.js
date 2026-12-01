import { randomUUID } from "crypto";
import cloudinary from "../config/cloudinary.js";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_VIDEO_SIZE = 100 * 1024 * 1024;

const IMAGE_FORMATS = ["jpg", "jpeg", "png", "webp", "gif"];
const VIDEO_FORMATS = ["mp4", "mov", "webm"];

export const generatePostUploadSignature = async (req, res, next) => {
  try {
    const { resourceType } = req.body || {};

    if (!["image", "video"].includes(resourceType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid media type.",
      });
    }

    if (!req.user?._id) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const timestamp = Math.floor(Date.now() / 1000);

    // Each authenticated user receives a separate upload folder.
    const folder = `circleup/post-uploads/${req.user._id}`;

    // Generate the public ID on the server.
    const publicId = randomUUID();

    const paramsToSign = {
      timestamp,
      folder,
      public_id: publicId,
      overwrite: false,
    };

    const signature = cloudinary.utils.api_sign_request(
      paramsToSign,
      process.env.CLOUDINARY_API_SECRET
    );

    return res.status(200).json({
      success: true,
      upload: {
        cloudName: process.env.CLOUDINARY_CLOUD_NAME,
        apiKey: process.env.CLOUDINARY_API_KEY,
        timestamp,
        signature,
        folder,
        publicId,
        resourceType,
        maxBytes:
          resourceType === "image"
            ? MAX_IMAGE_SIZE
            : MAX_VIDEO_SIZE,
        allowedFormats:
          resourceType === "image"
            ? IMAGE_FORMATS
            : VIDEO_FORMATS,
      },
    });
  } catch (error) {
    next(error);
  }
};