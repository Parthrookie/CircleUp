import multer from "multer";

// Allowed image formats
const allowedTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

const storage = multer.memoryStorage();

const fileFilter = (req, file, callback) => {
  if (allowedTypes.includes(file.mimetype)) {
    return callback(null, true);
  }

  const error = new Error(
    "Only JPEG, PNG, and WebP images are allowed."
  );

  error.statusCode = 415;

  callback(error, false);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 2 * 1024 * 1024, // 2 MB
    files: 1,
  },
});

export default upload;