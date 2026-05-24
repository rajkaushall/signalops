// src/modules/health/health.routes.js

const router = require('express').Router();
const ApiResponse = require('../../common/utils/ApiResponse');

router.get('/', (req, res) => {
  res.status(200).json(
    new ApiResponse(
      200,
      {
        status: 'ok',
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV,
        uptime: `${Math.floor(process.uptime())}s`,
      },
      'Server is healthy'
    )
  );
});

module.exports = router;