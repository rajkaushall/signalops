const { z } = require('zod');
const { objectId } = require('../../common/validators/schemas');

const organizationParams = {
  organizationId: objectId,
};

const incidentParams = {
  ...organizationParams,
  incidentId: objectId,
};

const createIncidentSchema = z.object({
  params: z.object(organizationParams),
  body: z.object({
    service: objectId,
    title: z.string().trim().min(2).max(240),
    description: z.string().trim().max(4000).optional(),
    severity: z.enum(['low', 'medium', 'high', 'critical']).default('medium'),
    assignedTo: objectId.optional(),
  }),
});

const incidentParamsSchema = z.object({
  params: z.object(incidentParams),
});

const updateIncidentStatusSchema = incidentParamsSchema.extend({
  body: z.object({
    status: z.enum(['triggered', 'acknowledged', 'investigating', 'resolved', 'closed']),
    message: z.string().trim().max(1000).optional(),
  }),
});

const addCommentSchema = incidentParamsSchema.extend({
  body: z.object({
    message: z.string().trim().min(1).max(2000),
  }),
});

module.exports = {
  createIncidentSchema,
  incidentParamsSchema,
  updateIncidentStatusSchema,
  addCommentSchema,
};
