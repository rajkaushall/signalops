const ApiResponse = require('../../common/utils/ApiResponse');
const service = require('./alertRule.service');

const list = async (req, res) => {
  const rules = await service.listAlertRules(req.params.organizationId);
  res.status(200).json(new ApiResponse(200, rules, 'Alert rules fetched successfully'));
};

const create = async (req, res) => {
  const rule = await service.createAlertRule(req.params.organizationId, req.user._id, req.validated.body);
  res.status(201).json(new ApiResponse(201, rule, 'Alert rule created successfully'));
};

const remove = async (req, res) => {
  await service.deleteAlertRule(req.params.organizationId, req.params.ruleId);
  res.status(200).json(new ApiResponse(200, null, 'Alert rule deleted successfully'));
};

module.exports = {
  list,
  create,
  remove,
};
