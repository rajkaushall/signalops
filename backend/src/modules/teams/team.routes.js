const router = require('express').Router({ mergeParams: true });
const asyncHandler = require('../../common/utils/asyncHandler');
const validate = require('../../common/middleware/validate.middleware');
const controller = require('./team.controller');
const validation = require('./team.validation');

router.route('/')
  .get(asyncHandler(controller.list))
  .post(validate(validation.createTeamSchema), asyncHandler(controller.create));

router.route('/:teamId')
  .get(validate(validation.teamParamsSchema), asyncHandler(controller.get))
  .patch(validate(validation.updateTeamSchema), asyncHandler(controller.update));

router.post(
  '/:teamId/members',
  validate(validation.addTeamMemberSchema),
  asyncHandler(controller.addMember)
);

module.exports = router;
