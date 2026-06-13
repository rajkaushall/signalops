const router = require('express').Router({ mergeParams: true });
const asyncHandler = require('../../common/utils/asyncHandler');
const validate = require('../../common/middleware/validate.middleware');
const controller = require('./alert.controller');
const validation = require('./alert.validation');

router.get('/', asyncHandler(controller.list));
router.post(
  '/:alertId/acknowledge',
  validate(validation.alertParamsSchema),
  asyncHandler(controller.acknowledge)
);

module.exports = router;
