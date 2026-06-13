const { z } = require('zod');

const ingestEventSchema = z.object({
  headers: z.object({
    'x-signalops-api-key': z.string().min(20),
  }).passthrough(),
  body: z.object({
    level: z.enum(['debug', 'info', 'warn', 'error', 'critical']),
    message: z.string().trim().min(1).max(4000),
    source: z.string().trim().max(200).optional(),
    timestamp: z.coerce.date().optional(),
    metadata: z.record(z.any()).default({}),
    requestId: z.string().trim().max(200).optional(),
  }),
});

module.exports = {
  ingestEventSchema,
};
