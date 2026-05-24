// src/common/utils/asyncHandler.js
// Wraps async route handlers so we don't need try-catch everywhere.
// Why: Without this, every async controller function needs its own
// try-catch block. This wrapper catches errors automatically and
// passes them to the global error middleware via next(error).

const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;