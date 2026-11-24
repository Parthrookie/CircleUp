import deleteFromCloudinary from "./cloudinaryDelete.js";

// =====================================
// UPLOADED MEDIA CLEANUP
// =====================================
//
// Wraps a controller that receives freshly uploaded Cloudinary media in
// req.uploadedMedia. The controller must set `req.mediaCommitted = true`
// as soon as the media is saved on a post.
//
// If the handler finishes (or throws) WITHOUT committing the media -
// 400/403/404 early returns, validation errors, crashes - the newly
// uploaded files are removed so they don't pile up in Cloudinary.

export const cleanupUploadedMedia = async (req) => {
  const media = req.uploadedMedia || [];

  if (media.length === 0) return;

  const results = await Promise.allSettled(
    media.map((item) => deleteFromCloudinary(item.publicId, item.type)),
  );

  results.forEach((result) => {
    if (result.status === "rejected") {
      console.error("Cloudinary media cleanup failed:", result.reason);
    }
  });
};

export const withMediaCleanup = (handler) => async (req, res, next) => {
  try {
    await handler(req, res, next);
  } finally {
    if (!req.mediaCommitted) {
      await cleanupUploadedMedia(req);
    }
  }
};
