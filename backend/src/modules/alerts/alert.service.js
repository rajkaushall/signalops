const ApiError = require('../../common/utils/ApiError');
const Alert = require('../../models/Alert.model');
const { appendTimeline } = require('../incidents/incident.service');

const listAlerts = async (organizationId, filters = {}) => {
  const query = { organization: organizationId };

  if (filters.status) {
    query.status = filters.status;
  }

  if (filters.service) {
    query.service = filters.service;
  }

  return Alert.find(query).sort({ createdAt: -1 });
};

const acknowledgeAlert = async (organizationId, alertId, userId) => {
  const alert = await Alert.findOneAndUpdate(
    { _id: alertId, organization: organizationId },
    {
      status: 'acknowledged',
      acknowledgedBy: userId,
      acknowledgedAt: new Date(),
    },
    { new: true }
  );

  if (!alert) {
    throw new ApiError(404, 'Alert not found');
  }

  if (alert.incident) {
    await appendTimeline({
      organization: organizationId,
      incident: alert.incident,
      eventType: 'system_note',
      actor: userId,
      message: 'Linked alert acknowledged',
      metadata: { alert: alert._id },
    });
  }

  return alert;
};

module.exports = {
  listAlerts,
  acknowledgeAlert,
};
