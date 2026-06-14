const ApiResponse = require('../../common/utils/ApiResponse');
const service = require('./organization.service');

const create = async (req, res) => {
  const organization = await service.createOrganization(req.user._id, req.validated.body);
  res.status(201).json(new ApiResponse(201, organization, 'Organization created successfully'));
};

const list = async (req, res) => {
  const organizations = await service.listOrganizations(req.user._id);
  res.status(200).json(new ApiResponse(200, organizations, 'Organizations fetched successfully'));
};

const get = async (req, res) => {
  const organization = await service.getOrganization(req.params.organizationId);
  res.status(200).json(new ApiResponse(200, organization, 'Organization fetched successfully'));
};

const update = async (req, res) => {
  const organization = await service.updateOrganization(req.params.organizationId, req.validated.body);
  res.status(200).json(new ApiResponse(200, organization, 'Organization updated successfully'));
};

const addMember = async (req, res) => {
  const organization = await service.addMember(req.params.organizationId, req.validated.body.email);
  res.status(200).json(new ApiResponse(200, organization, 'Organization member added successfully'));
};

module.exports = {
  create,
  list,
  get,
  update,
  addMember,
};
