const router = require('express').Router({ mergeParams: true });
const asyncHandler = require('../../common/utils/asyncHandler');
const validate = require('../../common/middleware/validate.middleware');
const controller = require('./alertRule.controller');
const validation = require('./alertRule.validation');

router.route('/')
  .get(asyncHandler(controller.list))
  .post(validate(validation.createAlertRuleSchema), asyncHandler(controller.create));

router.delete(
  '/:ruleId',
  validate(validation.alertRuleParamsSchema),
  asyncHandler(controller.remove)
);

module.exports = router;
