const { z } = require('zod');
const { objectId } = require('../../common/validators/schemas');

const createAlertRuleSchema = z.object({
  params: z.object({
    organizationId: objectId,
  }),
  body: z.object({
    service: objectId.optional(),
    name: z.string().trim().min(2).max(160),
    description: z.string().trim().max(1000).optional(),
    level: z.enum(['warn', 'error', 'critical']).default('error'),
    threshold: z.number().int().min(1),
    windowMinutes: z.number().int().min(1).max(1440),
    severity: z.enum(['low', 'medium', 'high', 'critical']).default('medium'),
    isEnabled: z.boolean().default(true),
  }),
});

const alertRuleParamsSchema = z.object({
  params: z.object({
    organizationId: objectId,
    ruleId: objectId,
  }),
});

module.exports = {
  createAlertRuleSchema,
  alertRuleParamsSchema,
};
