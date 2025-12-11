class ErrorHandler extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
  }
}

export const errorMiddleware = (err, req, res, next) => {
  // Start with the incoming error and normalize
  let error = err;
  error.message = error.message || "Internal Server Error";
  error.statusCode = error.statusCode || 500;

  if (error.code === 11000) {
    const message = `Duplicate ${Object.keys(error.keyValue)} Entered`;
    error = new ErrorHandler(message, 400);
  }
  if (error.name === "JsonWebTokenError") {
    const message = `Json Web Token is invalid, Try again!`;
    error = new ErrorHandler(message, 400);
  }
  if (error.name === "TokenExpiredError") {
    const message = `Json Web Token is expired, Try again!`;
    error = new ErrorHandler(message, 400);
  }
  if (error.name === "CastError") {
    const message = `Invalid ${error.path}`;
    error = new ErrorHandler(message, 400);
  }

  const errorMessage = error.errors
    ? Object.values(error.errors)
        .map((e) => e.message)
        .join(" ")
    : error.message;

  return res.status(error.statusCode).json({
    success: false,
    message: errorMessage,
  });
};

export default ErrorHandler;
