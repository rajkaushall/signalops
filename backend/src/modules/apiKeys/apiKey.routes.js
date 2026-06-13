const router = require('express').Router({ mergeParams: true });
const asyncHandler = require('../../common/utils/asyncHandler');
const validate = require('../../common/middleware/validate.middleware');
const controller = require('./apiKey.controller');
const validation = require('./apiKey.validation');

router.route('/')
  .get(asyncHandler(controller.list))
  .post(validate(validation.createApiKeySchema), asyncHandler(controller.create));

router.delete(
  '/:apiKeyId',
  validate(validation.apiKeyParamsSchema),
  asyncHandler(controller.revoke)
);

module.exports = router;
