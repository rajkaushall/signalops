const { z } = require('zod');
const { objectId } = require('../../common/validators/schemas');

const organizationParams = {
  organizationId: objectId,
};

const teamParams = {
  ...organizationParams,
  teamId: objectId,
};

const createTeamSchema = z.object({
  params: z.object(organizationParams),
  body: z.object({
    name: z.string().trim().min(2).max(100),
    description: z.string().trim().max(500).optional(),
    members: z.array(z.object({
      user: objectId,
      role: z.enum(['member', 'lead', 'manager']).default('member'),
    })).default([]),
  }),
});

const teamParamsSchema = z.object({
  params: z.object(teamParams),
});

const updateTeamSchema = teamParamsSchema.extend({
  body: z.object({
    name: z.string().trim().min(2).max(100).optional(),
    description: z.string().trim().max(500).optional(),
  }).refine((body) => Object.keys(body).length > 0, 'Provide at least one field'),
});

const addTeamMemberSchema = teamParamsSchema.extend({
  body: z.object({
    userId: objectId,
    role: z.enum(['member', 'lead', 'manager']).default('member'),
  }),
});

module.exports = {
  createTeamSchema,
  teamParamsSchema,
  updateTeamSchema,
  addTeamMemberSchema,
};
