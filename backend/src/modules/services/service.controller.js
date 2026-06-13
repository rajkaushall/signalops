const ApiResponse = require('../../common/utils/ApiResponse');
const service = require('./service.service');

const list = async (req, res) => {
  const services = await service.listServices(req.params.organizationId);
  res.status(200).json(new ApiResponse(200, services, 'Services fetched successfully'));
};

const create = async (req, res) => {
  const result = await service.createService(req.params.organizationId, req.user._id, req.validated.body);
  res.status(201).json(new ApiResponse(201, result, 'Service created successfully'));
};

const get = async (req, res) => {
  const result = await service.getService(req.params.organizationId, req.params.serviceId);
  res.status(200).json(new ApiResponse(200, result, 'Service fetched successfully'));
};

const update = async (req, res) => {
  const result = await service.updateService(req.params.organizationId, req.params.serviceId, req.validated.body);
  res.status(200).json(new ApiResponse(200, result, 'Service updated successfully'));
};

const remove = async (req, res) => {
  await service.deleteService(req.params.organizationId, req.params.serviceId);
  res.status(200).json(new ApiResponse(200, null, 'Service deleted successfully'));
};

module.exports = {
  list,
  create,
  get,
  update,
  remove,
};
