const ApiError = require('../../common/utils/ApiError');
const Team = require('../../models/Team.model');
const User = require('../../models/User.model');

const listTeams = async (organizationId) => Team.find({ organization: organizationId }).sort({ name: 1 });

const createTeam = async (organizationId, payload) => Team.create({
  organization: organizationId,
  name: payload.name,
  description: payload.description,
  members: payload.members,
});

const getTeam = async (organizationId, teamId) => {
  const team = await Team.findOne({ _id: teamId, organization: organizationId });
  if (!team) {
    throw new ApiError(404, 'Team not found');
  }

  return team;
};

const updateTeam = async (organizationId, teamId, payload) => {
  const team = await Team.findOneAndUpdate(
    { _id: teamId, organization: organizationId },
    payload,
    { new: true, runValidators: true }
  );

  if (!team) {
    throw new ApiError(404, 'Team not found');
  }

  return team;
};

const addTeamMember = async (organizationId, teamId, payload) => {
  const user = await User.findById(payload.userId);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  const team = await Team.findOneAndUpdate(
    { _id: teamId, organization: organizationId },
    {
      $addToSet: {
        members: {
          user: payload.userId,
          role: payload.role,
          joinedAt: new Date(),
        },
      },
    },
    { new: true }
  );

  if (!team) {
    throw new ApiError(404, 'Team not found');
  }

  return team;
};

module.exports = {
  listTeams,
  createTeam,
  getTeam,
  updateTeam,
  addTeamMember,
};
