// src/modules/health/health.routes.js
// Health check endpoint — a standard production pattern.
// Why: Load balancers, Kubernetes liveness probes, and monitoring
// systems ping /health to check if the app is running.
// If this returns 200, the app is alive.

const router = require('express').Router();
const ApiResponse = require('../../common/utils/ApiResponse');

router.get('/', (req, res) => {
  res.status(200).json(
    new ApiResponse(200, {
      status: 'ok',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV,
      uptime: `${Math.floor(process.uptime())}s`,
    }, 'Server is healthy')
  );
});

module.exports = router;