const ApiError = require('../../common/utils/ApiError');
const AlertRule = require('../../models/AlertRule.model');
const Service = require('../../models/Service.model');

const listAlertRules = async (organizationId) => AlertRule
  .find({ organization: organizationId })
  .sort({ createdAt: -1 });

const createAlertRule = async (organizationId, userId, payload) => {
  if (payload.service) {
    const service = await Service.exists({ _id: payload.service, organization: organizationId });
    if (!service) {
      throw new ApiError(404, 'Service not found');
    }
  }

  return AlertRule.create({
    ...payload,
    organization: organizationId,
    createdBy: userId,
  });
};

const deleteAlertRule = async (organizationId, ruleId) => {
  const rule = await AlertRule.findOneAndDelete({ _id: ruleId, organization: organizationId });
  if (!rule) {
    throw new ApiError(404, 'Alert rule not found');
  }

  return rule;
};

module.exports = {
  listAlertRules,
  createAlertRule,
  deleteAlertRule,
};
