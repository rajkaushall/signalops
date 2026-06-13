const ApiError = require('../utils/ApiError');
const config = require('../../config/env');

const errorMiddleware = (err, req, res, _next) => {
  let error = err;

  if (error?.code === 11000) {
    const fields = Object.keys(error.keyPattern || {});
    error = new ApiError(409, 'Duplicate resource', fields);
  }

  if (error?.name === 'ValidationError') {
    const errors = Object.values(error.errors || {}).map((validationError) => validationError.message);
    error = new ApiError(400, 'Validation failed', errors);
  }

  if (!(error instanceof ApiError)) {
    const statusCode = error.statusCode || 500;
    const message = error.message || 'Something went wrong';
    error = new ApiError(statusCode, message, error?.errors || [], err.stack);
  }

  const response = {
    success: false,
    message: error.message,
    errors: error.errors || [],
    ...(config.env === 'development' && { stack: error.stack }),
  };

  return res.status(error.statusCode).json(response);
};

module.exports = errorMiddleware;
