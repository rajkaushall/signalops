const router = require('express').Router({ mergeParams: true });
const asyncHandler = require('../../common/utils/asyncHandler');
const validate = require('../../common/middleware/validate.middleware');
const controller = require('./service.controller');
const validation = require('./service.validation');

router.route('/')
  .get(asyncHandler(controller.list))
  .post(validate(validation.createServiceSchema), asyncHandler(controller.create));

router.route('/:serviceId')
  .get(validate(validation.serviceParamsSchema), asyncHandler(controller.get))
  .patch(validate(validation.updateServiceSchema), asyncHandler(controller.update))
  .delete(validate(validation.serviceParamsSchema), asyncHandler(controller.remove));

module.exports = router;
