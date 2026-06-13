const router = require('express').Router({ mergeParams: true });
const asyncHandler = require('../../common/utils/asyncHandler');
const validate = require('../../common/middleware/validate.middleware');
const controller = require('./incident.controller');
const validation = require('./incident.validation');

router.route('/')
  .get(asyncHandler(controller.list))
  .post(validate(validation.createIncidentSchema), asyncHandler(controller.create));

router.route('/:incidentId')
  .get(validate(validation.incidentParamsSchema), asyncHandler(controller.get));

router.patch(
  '/:incidentId/status',
  validate(validation.updateIncidentStatusSchema),
  asyncHandler(controller.updateStatus)
);

router.get(
  '/:incidentId/timeline',
  validate(validation.incidentParamsSchema),
  asyncHandler(controller.timeline)
);

router.post(
  '/:incidentId/timeline',
  validate(validation.addCommentSchema),
  asyncHandler(controller.comment)
);

module.exports = router;
