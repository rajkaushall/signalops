// src/common/utils/ApiError.js
// A custom error class that carries HTTP status codes.
// Why: When we throw errors deep in the service layer,
// we want the error handler to know what status code to respond with.

class ApiError extends Error {
  constructor(statusCode, message, errors = [], stack = '') {
    super(message);
    this.statusCode = statusCode;
    this.message = message;
    this.success = false;
    this.errors = errors;

    if (stack) {
      this.stack = stack;
    } else {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

module.exports = ApiError;