const errorHandler = (err, req, res, next) => {
  console.error("Error:", err);

  // Default error
  let statusCode = 500;
  let message = "Internal Server Error";
  let details = null;

  // Handle different types of errors
  if (err.name === "ValidationError") {
    statusCode = 400;
    message = "Validation Error";
    details = err.message;
  } else if (err.name === "SyntaxError" && err.status === 400) {
    statusCode = 400;
    message = "Invalid JSON";
  } else if (err.code === "ENOTFOUND") {
    statusCode = 503;
    message = "Service temporarily unavailable";
  } else if (err.code === "ECONNREFUSED") {
    statusCode = 503;
    message = "External service unavailable";
  } else if (err.status) {
    statusCode = err.status;
    message = err.message;
  } else if (err.message) {
    message = err.message;
  }

  // Log error details in development
  if (process.env.NODE_ENV === "development") {
    console.error("Stack trace:", err.stack);
    details = err.stack;
  }

  // Send error response
  res.status(statusCode).json({
    error: message,
    ...(details && { details }),
    timestamp: new Date().toISOString(),
    path: req.originalUrl,
  });
};

module.exports = errorHandler;
