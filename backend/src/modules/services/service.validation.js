const { z } = require('zod');
const { objectId, slug } = require('../../common/validators/schemas');

const createServiceSchema = z.object({
  params: z.object({
    organizationId: objectId,
  }),
  body: z.object({
    name: z.string().trim().min(2).max(120),
    slug: slug.optional(),
    description: z.string().trim().max(1000).optional(),
    team: objectId.optional(),
    environment: z.enum(['development', 'staging', 'production']).default('production'),
    metadata: z.record(z.string()).default({}),
  }),
});

const serviceParamsSchema = z.object({
  params: z.object({
    organizationId: objectId,
    serviceId: objectId,
  }),
});

const updateServiceSchema = serviceParamsSchema.extend({
  body: z.object({
    name: z.string().trim().min(2).max(120).optional(),
    slug: slug.optional(),
    description: z.string().trim().max(1000).optional(),
    team: objectId.optional(),
    environment: z.enum(['development', 'staging', 'production']).optional(),
    status: z.enum(['operational', 'degraded', 'down', 'maintenance']).optional(),
    metadata: z.record(z.string()).optional(),
  }).refine((body) => Object.keys(body).length > 0, 'Provide at least one field'),
});

module.exports = {
  createServiceSchema,
  serviceParamsSchema,
  updateServiceSchema,
};
