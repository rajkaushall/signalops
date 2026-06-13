const router = require('express').Router();
const ApiResponse = require('../../common/utils/ApiResponse');
const config = require('../../config/env');

router.get('/', (req, res) => {
  res.status(200).json(
    new ApiResponse(
      200,
      {
        status: 'ok',
        timestamp: new Date().toISOString(),
        environment: config.env,
        uptime: `${Math.floor(process.uptime())}s`,
      },
      'Server is healthy'
    )
  );
});

module.exports = router;
