const { z } = require('zod');
const { objectId } = require('../../common/validators/schemas');

const alertParamsSchema = z.object({
  params: z.object({
    organizationId: objectId,
    alertId: objectId,
  }),
});

module.exports = {
  alertParamsSchema,
};
