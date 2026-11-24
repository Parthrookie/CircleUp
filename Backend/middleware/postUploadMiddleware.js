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

const getMaxFileSize = (mimetype) => {
  if (allowedImageTypes.includes(mimetype)) {
    return MAX_IMAGE_SIZE;
  }

  if (allowedVideoTypes.includes(mimetype)) {
    return MAX_VIDEO_SIZE;
  }

  return 0;
};

// Custom memory storage with per-file size limits.
const storage = {
  _handleFile(req, file, cb) {
    const maxSize = getMaxFileSize(file.mimetype);

    if (!maxSize) {
      return cb(new Error("Unsupported media format."));
    }

    const chunks = [];
    let size = 0;
    let failed = false;

    file.stream.on("data", (chunk) => {
      if (failed) return;

      size += chunk.length;

      if (size > maxSize) {
        failed = true;
        chunks.length = 0;

        const error = new Error(
          allowedImageTypes.includes(file.mimetype)
            ? "Image exceeds the 5 MB limit."
            : "Video exceeds the 100 MB limit."
        );

        error.statusCode = 413;

        cb(error);
        file.stream.resume();
        return;
      }

      chunks.push(chunk);
    });

    file.stream.on("error", (error) => {
      if (failed) return;

      failed = true;
      cb(error);
    });

    file.stream.on("end", () => {
      if (failed) return;

      cb(null, {
        buffer: Buffer.concat(chunks),
        size,
      });
    });
  },

  _removeFile(req, file, cb) {
    delete file.buffer;
    cb(null);
  },
};

const fileFilter = (req, file, cb) => {
  if (
    allowedImageTypes.includes(file.mimetype) ||
    allowedVideoTypes.includes(file.mimetype)
  ) {
    return cb(null, true);
  }

  const error = new Error("Unsupported media format.");
  error.statusCode = 415;

  return cb(error);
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
      return res.status(413).json({
        success: false,
        message: "Each image must be 5 MB or smaller.",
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