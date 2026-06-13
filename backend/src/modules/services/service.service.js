const ApiError = require('../../common/utils/ApiError');
const slugify = require('../../common/utils/slugify');
const Service = require('../../models/Service.model');

const listServices = async (organizationId) => Service.find({ organization: organizationId }).sort({ name: 1 });

const createService = async (organizationId, userId, payload) => Service.create({
  organization: organizationId,
  createdBy: userId,
  name: payload.name,
  slug: payload.slug || slugify(payload.name),
  description: payload.description,
  team: payload.team,
  environment: payload.environment,
  metadata: payload.metadata,
});

const getService = async (organizationId, serviceId) => {
  const service = await Service.findOne({ _id: serviceId, organization: organizationId });
  if (!service) {
    throw new ApiError(404, 'Service not found');
  }

  return service;
};

const updateService = async (organizationId, serviceId, payload) => {
  const update = { ...payload };
  const service = await Service.findOneAndUpdate(
    { _id: serviceId, organization: organizationId },
    update,
    { new: true, runValidators: true }
  );

  if (!service) {
    throw new ApiError(404, 'Service not found');
  }

  return service;
};

const deleteService = async (organizationId, serviceId) => {
  const service = await Service.findOneAndDelete({ _id: serviceId, organization: organizationId });
  if (!service) {
    throw new ApiError(404, 'Service not found');
  }

  return service;
};

module.exports = {
  listServices,
  createService,
  getService,
  updateService,
  deleteService,
};
