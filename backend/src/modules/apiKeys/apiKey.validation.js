const { z } = require('zod');
const { objectId } = require('../../common/validators/schemas');

const routeParams = {
  organizationId: objectId,
  serviceId: objectId,
};

const createApiKeySchema = z.object({
  params: z.object(routeParams),
  body: z.object({
    name: z.string().trim().min(2).max(120),
    expiresAt: z.coerce.date().optional(),
  }),
});

const apiKeyParamsSchema = z.object({
  params: z.object({
    ...routeParams,
    apiKeyId: objectId,
  }),
});

module.exports = {
  createApiKeySchema,
  apiKeyParamsSchema,
};
