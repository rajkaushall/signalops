const ApiResponse = require('../../common/utils/ApiResponse');
const service = require('./team.service');

const list = async (req, res) => {
  const teams = await service.listTeams(req.params.organizationId);
  res.status(200).json(new ApiResponse(200, teams, 'Teams fetched successfully'));
};

const create = async (req, res) => {
  const team = await service.createTeam(req.params.organizationId, req.validated.body);
  res.status(201).json(new ApiResponse(201, team, 'Team created successfully'));
};

const get = async (req, res) => {
  const team = await service.getTeam(req.params.organizationId, req.params.teamId);
  res.status(200).json(new ApiResponse(200, team, 'Team fetched successfully'));
};

const update = async (req, res) => {
  const team = await service.updateTeam(req.params.organizationId, req.params.teamId, req.validated.body);
  res.status(200).json(new ApiResponse(200, team, 'Team updated successfully'));
};

const addMember = async (req, res) => {
  const team = await service.addTeamMember(req.params.organizationId, req.params.teamId, req.validated.body);
  res.status(200).json(new ApiResponse(200, team, 'Team member added successfully'));
};

module.exports = {
  list,
  create,
  get,
  update,
  addMember,
};
