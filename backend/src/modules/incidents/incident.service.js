const ApiError = require('../../common/utils/ApiError');
const Incident = require('../../models/Incident.model');
const IncidentTimeline = require('../../models/IncidentTimeline.model');
const Service = require('../../models/Service.model');

const VALID_TRANSITIONS = {
  triggered: ['acknowledged', 'investigating', 'resolved'],
  acknowledged: ['investigating', 'resolved'],
  investigating: ['resolved'],
  resolved: ['closed'],
  closed: [],
};

const STATUS_TIMESTAMP_FIELD = {
  acknowledged: 'acknowledgedAt',
  investigating: 'investigatingAt',
  resolved: 'resolvedAt',
  closed: 'closedAt',
};

const appendTimeline = async ({
  organization,
  incident,
  eventType,
  actor,
  message,
  metadata = {},
}) => IncidentTimeline.create({
  organization,
  incident,
  eventType,
  actor,
  message,
  metadata,
});

const assertServiceInOrganization = async (organizationId, serviceId) => {
  const service = await Service.exists({ _id: serviceId, organization: organizationId });
  if (!service) {
    throw new ApiError(404, 'Service not found');
  }
};

const listIncidents = async (organizationId, filters = {}) => {
  const query = { organization: organizationId };

  if (filters.status) {
    query.status = filters.status;
  }

  if (filters.service) {
    query.service = filters.service;
  }

  return Incident.find(query).sort({ createdAt: -1 });
};

const createIncident = async (organizationId, userId, payload) => {
  await assertServiceInOrganization(organizationId, payload.service);

  const incident = await Incident.create({
    organization: organizationId,
    service: payload.service,
    title: payload.title,
    description: payload.description,
    severity: payload.severity,
    assignedTo: payload.assignedTo,
  });

  await appendTimeline({
    organization: organizationId,
    incident: incident._id,
    eventType: 'incident_created',
    actor: userId,
    message: 'Incident created manually',
  });

  return incident;
};

const getIncident = async (organizationId, incidentId) => {
  const incident = await Incident.findOne({ _id: incidentId, organization: organizationId });
  if (!incident) {
    throw new ApiError(404, 'Incident not found');
  }

  return incident;
};

const updateStatus = async (organizationId, incidentId, userId, status, message) => {
  const incident = await getIncident(organizationId, incidentId);

  if (incident.status === status) {
    return incident;
  }

  if (!VALID_TRANSITIONS[incident.status].includes(status)) {
    throw new ApiError(409, `Cannot transition incident from ${incident.status} to ${status}`);
  }

  const previousStatus = incident.status;
  incident.status = status;

  const timestampField = STATUS_TIMESTAMP_FIELD[status];
  if (timestampField) {
    incident[timestampField] = new Date();
  }

  await incident.save();
  await appendTimeline({
    organization: organizationId,
    incident: incident._id,
    eventType: 'status_changed',
    actor: userId,
    message: message || `Status changed from ${previousStatus} to ${status}`,
    metadata: {
      from: previousStatus,
      to: status,
    },
  });

  return incident;
};

const listTimeline = async (organizationId, incidentId) => {
  await getIncident(organizationId, incidentId);

  return IncidentTimeline
    .find({ organization: organizationId, incident: incidentId })
    .sort({ createdAt: 1 });
};

const addComment = async (organizationId, incidentId, userId, message) => {
  await getIncident(organizationId, incidentId);

  return appendTimeline({
    organization: organizationId,
    incident: incidentId,
    eventType: 'comment_added',
    actor: userId,
    message,
  });
};

module.exports = {
  VALID_TRANSITIONS,
  appendTimeline,
  listIncidents,
  createIncident,
  getIncident,
  updateStatus,
  listTimeline,
  addComment,
};
