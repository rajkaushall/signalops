const crypto = require('crypto');
const ApiError = require('../../common/utils/ApiError');
const ApiKey = require('../../models/ApiKey.model');
const Service = require('../../models/Service.model');

const hashApiKey = (key) => crypto.createHash('sha256').update(key).digest('hex');

const generateRawApiKey = () => `sigops_live_${crypto.randomBytes(32).toString('base64url')}`;

const assertServiceInOrganization = async (organizationId, serviceId) => {
  const service = await Service.findOne({ _id: serviceId, organization: organizationId });
  if (!service) {
    throw new ApiError(404, 'Service not found');
  }

  return service;
};

const listApiKeys = async (organizationId, serviceId) => {
  await assertServiceInOrganization(organizationId, serviceId);
  return ApiKey.find({ organization: organizationId, service: serviceId }).sort({ createdAt: -1 });
};

const createApiKey = async (organizationId, serviceId, userId, payload) => {
  await assertServiceInOrganization(organizationId, serviceId);

  const rawKey = generateRawApiKey();
  const key = await ApiKey.create({
    organization: organizationId,
    service: serviceId,
    name: payload.name,
    keyHash: hashApiKey(rawKey),
    keyPrefix: rawKey.slice(0, 18),
    createdBy: userId,
    expiresAt: payload.expiresAt,
  });

  return {
    apiKey: key,
    rawKey,
  };
};

const revokeApiKey = async (organizationId, serviceId, apiKeyId) => {
  const key = await ApiKey.findOneAndUpdate(
    { _id: apiKeyId, organization: organizationId, service: serviceId },
    { revokedAt: new Date() },
    { new: true }
  );

  if (!key) {
    throw new ApiError(404, 'API key not found');
  }

  return key;
};

const findValidApiKey = async (rawKey) => {
  const keyHash = hashApiKey(rawKey);
  const key = await ApiKey.findOne({ keyHash }).select('+keyHash');

  if (!key || key.revokedAt || (key.expiresAt && key.expiresAt <= new Date())) {
    throw new ApiError(401, 'Invalid or revoked API key');
  }

  await ApiKey.updateOne({ _id: key._id }, { lastUsedAt: new Date() });
  return key;
};

module.exports = {
  hashApiKey,
  listApiKeys,
  createApiKey,
  revokeApiKey,
  findValidApiKey,
};
