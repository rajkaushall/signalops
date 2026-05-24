// src/server.js
// The entry point. Starts the HTTP server.
// Kept minimal — only starts the server, handles uncaught errors.

require('dotenv').config();
require('express-async-errors');
const app = require('./app');
const config = require('./config/env');

const PORT = config.port;

const server = app.listen(PORT, () => {
  console.log(`
  ┌────────────────────────────────────────┐
  │   SignalOps API Server                 │
  │   Environment : ${config.env.padEnd(22)}│
  │   Port        : ${String(PORT).padEnd(22)}│
  │   Health      : /api/v1/health         │
  └────────────────────────────────────────┘
  `);
});

// Handle unhandled promise rejections
// Why: If any promise rejects without a catch, Node will crash.
// This catches it gracefully and shuts down properly.
process.on('unhandledRejection', (err) => {
  console.error('UNHANDLED REJECTION! Shutting down...');
  console.error(err.name, err.message);
  server.close(() => {
    process.exit(1);
  });
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('UNCAUGHT EXCEPTION! Shutting down...');
  console.error(err.name, err.message);
  process.exit(1);
});

module.exports = server;