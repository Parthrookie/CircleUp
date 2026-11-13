import multer from "multer";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_VIDEO_SIZE = 100 * 1024 * 1024;

const allowedImageTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];

const allowedVideoTypes = [
  "video/mp4",
  "video/webm",
  "video/quicktime",
];

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (
    allowedImageTypes.includes(file.mimetype) ||
    allowedVideoTypes.includes(file.mimetype)
  ) {
    return cb(null, true);
  }

const error = new Error("Unsupported media format.");
error.statusCode = 415;

return cb(error, false);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    files: 10,
    fileSize: MAX_VIDEO_SIZE,
  },
});

// Validate media after Multer processes the files.
export const validatePostMedia = (req, res, next) => {
  try {
    const files = req.files || [];

    if (files.length > 10) {
      return res.status(400).json({
        success: false,
        message: "Maximum 10 media files are allowed.",
      });
    }

    const images = files.filter((file) =>
      allowedImageTypes.includes(file.mimetype)
    );

    const videos = files.filter((file) =>
      allowedVideoTypes.includes(file.mimetype)
    );

    if (images.length > 0 && videos.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Images and videos cannot be mixed in one post.",
      });
    }

    if (images.length > 10) {
      return res.status(400).json({
        success: false,
        message: "Maximum 10 images are allowed.",
      });
    }

    if (images.some((file) => file.size > MAX_IMAGE_SIZE)) {
      return res.status(400).json({
        success: false,
        message: "Each image must be smaller than 5 MB.",
      });
    }

    if (videos.length > 1) {
      return res.status(400).json({
        success: false,
        message: "Only one video is allowed per post.",
      });
    }

    next();
  } catch (error) {
    next(error);
  }
};

export const uploadPostMedia = upload.array("media", 10);