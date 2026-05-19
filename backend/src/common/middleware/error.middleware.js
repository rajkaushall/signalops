// src/common/middleware/error.middleware.js
// Global error handler — the last middleware in the chain.
// Express recognizes it as an error handler because it has 4 params: (err, req, res, next)
// Any error passed to next(err) anywhere in the app lands here.

const ApiError = require('../utils/ApiError');

const errorMiddleware = (err, req, res, next) => {
  let error = err;

  // If the error is not an instance of ApiError, convert it
  if (!(error instanceof ApiError)) {
    const statusCode = error.statusCode || 500;
    const message = error.message || 'Something went wrong';
    error = new ApiError(statusCode, message, error?.errors || [], err.stack);
  }

  const response = {
    success: false,
    message: error.message,
    errors: error.errors || [],
    // Only show stack trace in development — never in production
    ...(process.env.NODE_ENV === 'development' && { stack: error.stack }),
  };

  return res.status(error.statusCode).json(response);
};

module.exports = errorMiddleware;