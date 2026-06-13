const router = require('express').Router();
const asyncHandler = require('../../common/utils/asyncHandler');
const validate = require('../../common/middleware/validate.middleware');
const controller = require('./ingestion.controller');
const validation = require('./ingestion.validation');

router.post('/events', validate(validation.ingestEventSchema), asyncHandler(controller.ingest));

module.exports = router;
