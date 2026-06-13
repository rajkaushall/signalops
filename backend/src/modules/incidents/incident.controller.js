const ApiResponse = require('../../common/utils/ApiResponse');
const service = require('./incident.service');

const list = async (req, res) => {
  const incidents = await service.listIncidents(req.params.organizationId, req.query);
  res.status(200).json(new ApiResponse(200, incidents, 'Incidents fetched successfully'));
};

const create = async (req, res) => {
  const incident = await service.createIncident(req.params.organizationId, req.user._id, req.validated.body);
  res.status(201).json(new ApiResponse(201, incident, 'Incident created successfully'));
};

const get = async (req, res) => {
  const incident = await service.getIncident(req.params.organizationId, req.params.incidentId);
  res.status(200).json(new ApiResponse(200, incident, 'Incident fetched successfully'));
};

const updateStatus = async (req, res) => {
  const incident = await service.updateStatus(
    req.params.organizationId,
    req.params.incidentId,
    req.user._id,
    req.validated.body.status,
    req.validated.body.message
  );
  res.status(200).json(new ApiResponse(200, incident, 'Incident status updated successfully'));
};

const timeline = async (req, res) => {
  const events = await service.listTimeline(req.params.organizationId, req.params.incidentId);
  res.status(200).json(new ApiResponse(200, events, 'Incident timeline fetched successfully'));
};

const comment = async (req, res) => {
  const event = await service.addComment(
    req.params.organizationId,
    req.params.incidentId,
    req.user._id,
    req.validated.body.message
  );
  res.status(201).json(new ApiResponse(201, event, 'Timeline comment added successfully'));
};

module.exports = {
  list,
  create,
  get,
  updateStatus,
  timeline,
  comment,
};
