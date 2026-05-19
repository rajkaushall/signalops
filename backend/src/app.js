// src/app.js
// The Express application setup.
// Registers all middleware and routes.
// Kept separate from server.js so it's easier to test.

require('dotenv').config();
require('express-async-errors'); // must be required before routes

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const errorMiddleware = require('./common/middleware/error.middleware');
const healthRoutes = require('./modules/health/health.routes');
const ApiError = require('./common/utils/ApiError');

const app = express();

// ─── Security Middleware ───────────────────────────────────────────────────────
// helmet sets secure HTTP headers (prevents clickjacking, XSS, etc.)
app.use(helmet());

// cors allows the frontend origin to call this API
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));

// ─── Request Parsing ───────────────────────────────────────────────────────────
// Parse JSON bodies — without this, req.body is undefined
app.use(express.json({ limit: '10kb' })); // 10kb limit prevents huge payloads
app.use(express.urlencoded({ extended: true }));

// ─── Request Logging ──────────────────────────────────────────────────────────
// morgan logs every request: method, path, status, response time
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/v1/health', healthRoutes);

// ─── 404 Handler ──────────────────────────────────────────────────────────────
// If no route matched, return 404
app.use((req, res, next) => {
  next(new ApiError(404, `Route ${req.method} ${req.originalUrl} not found`));
});

// ─── Global Error Handler ─────────────────────────────────────────────────────
// Must be registered last — after all routes
app.use(errorMiddleware);

module.exports = app;