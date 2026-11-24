export const notFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.originalUrl}`);

  error.statusCode = 404;

  next(error);
};

export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || "Something went wrong";

  // Ensure valid HTTP status code
  if (!Number.isInteger(statusCode) || statusCode < 400 || statusCode > 599) {
    statusCode = 500;
  }

  // Handle Multer errors
  if (err.name === "MulterError") {
    switch (err.code) {
      case "LIMIT_FILE_SIZE":
        statusCode = 413;
        message = "File too large";
        break;

      case "LIMIT_FILE_COUNT":
        statusCode = 400;
        message = "Too many files";
        break;

      case "LIMIT_UNEXPECTED_FILE":
        statusCode = 400;
        message = "Unexpected file field.";
        break;

      default:
        statusCode = 400;
        message = "Invalid file upload.";
    }
  }

  // Handle unsupported media formats
  if (err.message === "Unsupported media format.") {
    statusCode = 415;
    message = "Unsupported media format.";
  }

  // Handle Mongoose validation errors
  if (err.name === "ValidationError") {
    statusCode = 400;
    message = err.message;
  }

  // Handle invalid MongoDB ObjectId
  if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid resource ID.";
  }

  // Handle duplicate MongoDB fields
  if (err.code === 11000) {
    statusCode = 409;
    message = "A record with this information already exists.";
  }

  // Handle invalid JSON request body
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    statusCode = 400;
    message = "Invalid JSON request body.";
  }

  // Handle production server errors
  if (statusCode >= 500) {
    console.error("Server Error:", err);

    if (process.env.NODE_ENV === "production") {
      message = "Internal Server Error";
    }
  }

  return res.status(statusCode).json({
    success: false,
    message,
  });
};