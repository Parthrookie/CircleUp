import uploadToCloudinary from "../utils/cloudinaryUpload.js";
import deleteFromCloudinary from "../utils/cloudinaryDelete.js";

export const uploadPostMediaToCloudinary = async (
  req,
  res,
  next
) => {
  const uploadedMedia = [];

  try {
    const files = req.files || [];

    for (const file of files) {
      const resourceType = file.mimetype.startsWith("video/")
        ? "video"
        : "image";

      const folder =
        resourceType === "video"
          ? "posts/videos"
          : "posts/images";

      const result = await uploadToCloudinary(
        file.buffer,
        folder,
        resourceType
      );

      uploadedMedia.push({
        type: resourceType,
        url: result.url,
        publicId: result.publicId,
        thumbnailUrl: result.thumbnailUrl,
        format: result.format,
        width: result.width,
        height: result.height,
        size: result.size,
        duration: result.duration,
      });
    }

    req.uploadedMedia = uploadedMedia;

    next();
  } catch (error) {
    // Remove files already uploaded if another upload fails.
    await Promise.allSettled(
      uploadedMedia.map((media) =>
        deleteFromCloudinary(media.publicId, media.type)
      )
    );

    console.error("Post media upload error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to upload post media. Please try again.",
    });
  }
};