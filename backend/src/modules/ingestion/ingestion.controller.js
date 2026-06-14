const ApiResponse = require('../../common/utils/ApiResponse');
const service = require('./ingestion.service');

const ingest = async (req, res) => {
  const rawApiKey = req.headers['x-signalops-api-key'];
  const logEvent = await service.ingestEvent(rawApiKey, req.validated.body);
  res.status(202).json(new ApiResponse(202, logEvent, 'Log event accepted'));
};

module.exports = {
  ingest,
};
