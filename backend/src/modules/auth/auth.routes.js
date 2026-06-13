const router = require('express').Router();
const asyncHandler = require('../../common/utils/asyncHandler');
const validate = require('../../common/middleware/validate.middleware');
const { authenticate } = require('../../common/middleware/auth.middleware');
const controller = require('./auth.controller');
const validation = require('./auth.validation');

router.post('/register', validate(validation.registerSchema), asyncHandler(controller.register));
router.post('/login', validate(validation.loginSchema), asyncHandler(controller.login));
router.post('/refresh', validate(validation.refreshSchema), asyncHandler(controller.refresh));
router.post('/logout', authenticate, asyncHandler(controller.logout));
router.get('/me', authenticate, asyncHandler(controller.me));

module.exports = router;
