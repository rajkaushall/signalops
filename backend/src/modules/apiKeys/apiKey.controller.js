const ApiResponse = require('../../common/utils/ApiResponse');
const service = require('./apiKey.service');

const list = async (req, res) => {
  const keys = await service.listApiKeys(req.params.organizationId, req.params.serviceId);
  res.status(200).json(new ApiResponse(200, keys, 'API keys fetched successfully'));
};

const create = async (req, res) => {
  const result = await service.createApiKey(
    req.params.organizationId,
    req.params.serviceId,
    req.user._id,
    req.validated.body
  );
  res.status(201).json(new ApiResponse(201, result, 'API key created successfully'));
};

const revoke = async (req, res) => {
  const key = await service.revokeApiKey(
    req.params.organizationId,
    req.params.serviceId,
    req.params.apiKeyId
  );
  res.status(200).json(new ApiResponse(200, key, 'API key revoked successfully'));
};

module.exports = {
  list,
  create,
  revoke,
};
