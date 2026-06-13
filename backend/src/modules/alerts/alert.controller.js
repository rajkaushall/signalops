const ApiResponse = require('../../common/utils/ApiResponse');
const service = require('./alert.service');

const list = async (req, res) => {
  const alerts = await service.listAlerts(req.params.organizationId, req.query);
  res.status(200).json(new ApiResponse(200, alerts, 'Alerts fetched successfully'));
};

const acknowledge = async (req, res) => {
  const alert = await service.acknowledgeAlert(req.params.organizationId, req.params.alertId, req.user._id);
  res.status(200).json(new ApiResponse(200, alert, 'Alert acknowledged successfully'));
};

module.exports = {
  list,
  acknowledge,
};
