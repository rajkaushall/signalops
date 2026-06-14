const { z } = require('zod');
const { objectId, slug } = require('../../common/validators/schemas');

const createOrganizationSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(120),
    slug: slug.optional(),
  }),
});

const organizationParamsSchema = z.object({
  params: z.object({
    organizationId: objectId,
  }),
});

const updateOrganizationSchema = organizationParamsSchema.extend({
  body: z.object({
    name: z.string().trim().min(2).max(120).optional(),
    slug: slug.optional(),
  }).refine((body) => Object.keys(body).length > 0, 'Provide at least one field'),
});

const addMemberSchema = organizationParamsSchema.extend({
  body: z.object({
    email: z.string().trim().email().max(160),
  }),
});

module.exports = {
  createOrganizationSchema,
  organizationParamsSchema,
  updateOrganizationSchema,
  addMemberSchema,
};
