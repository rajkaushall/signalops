const router = require('express').Router();
const asyncHandler = require('../../common/utils/asyncHandler');
const validate = require('../../common/middleware/validate.middleware');
const { authorizeOrganization } = require('../../common/middleware/auth.middleware');
const controller = require('./organization.controller');
const validation = require('./organization.validation');

router.route('/')
  .get(asyncHandler(controller.list))
  .post(validate(validation.createOrganizationSchema), asyncHandler(controller.create));

router.route('/:organizationId')
  .get(validate(validation.organizationParamsSchema), authorizeOrganization, asyncHandler(controller.get))
  .patch(validate(validation.updateOrganizationSchema), authorizeOrganization, asyncHandler(controller.update));

router.post(
  '/:organizationId/members',
  validate(validation.addMemberSchema),
  authorizeOrganization,
  asyncHandler(controller.addMember)
);

module.exports = router;
