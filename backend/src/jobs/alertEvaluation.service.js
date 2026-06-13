const crypto = require('crypto');
const LogEvent = require('../models/LogEvent.model');
const AlertRule = require('../models/AlertRule.model');
const Alert = require('../models/Alert.model');
const Incident = require('../models/Incident.model');
const { appendTimeline } = require('../modules/incidents/incident.service');

const LEVEL_ORDER = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
  critical: 50,
};

const matchingLevels = (minimumLevel) => Object
  .entries(LEVEL_ORDER)
  .filter(([, value]) => value >= LEVEL_ORDER[minimumLevel])
  .map(([level]) => level);

const createDeduplicationKey = ({ ruleId, serviceId, timestamp, windowMinutes }) => {
  const bucketSizeMs = windowMinutes * 60 * 1000;
  const bucket = Math.floor(new Date(timestamp).getTime() / bucketSizeMs);
  const source = `${ruleId}:${serviceId}:${bucket}`;
  return crypto.createHash('sha256').update(source).digest('hex');
};

const createIncidentForAlert = async (alert, rule) => {
  const incident = await Incident.create({
    organization: alert.organization,
    service: alert.service,
    sourceAlert: alert._id,
    title: alert.title,
    description: `Alert rule "${rule.name}" crossed its threshold.`,
    severity: alert.severity,
    status: 'triggered',
  });

  alert.incident = incident._id;
  await alert.save();

  await appendTimeline({
    organization: incident.organization,
    incident: incident._id,
    eventType: 'incident_created',
    message: 'Incident created automatically from alert evaluation',
    metadata: {
      alert: alert._id,
      rule: rule._id,
    },
  });

  await appendTimeline({
    organization: incident.organization,
    incident: incident._id,
    eventType: 'alert_linked',
    message: `Linked alert ${alert._id}`,
    metadata: {
      alert: alert._id,
      deduplicationKey: alert.deduplicationKey,
    },
  });

  return incident;
};

const evaluateRule = async (logEvent, rule) => {
  const windowStart = new Date(logEvent.timestamp.getTime() - (rule.windowMinutes * 60 * 1000));
  const levels = matchingLevels(rule.level);

  const eventCount = await LogEvent.countDocuments({
    organization: logEvent.organization,
    service: logEvent.service,
    level: { $in: levels },
    timestamp: { $gte: windowStart, $lte: logEvent.timestamp },
  });

  if (eventCount < rule.threshold) {
    return null;
  }

  const deduplicationKey = createDeduplicationKey({
    ruleId: rule._id,
    serviceId: logEvent.service,
    timestamp: logEvent.timestamp,
    windowMinutes: rule.windowMinutes,
  });

  let alert = await Alert.findOneAndUpdate(
    { deduplicationKey },
    {
      $set: {
        eventCount,
        lastSeenAt: logEvent.timestamp,
      },
    },
    { new: true }
  );

  if (alert) {
    return alert;
  }

  alert = await Alert.create({
    organization: logEvent.organization,
    service: logEvent.service,
    rule: rule._id,
    title: `${rule.name}: ${eventCount} ${rule.level}+ events in ${rule.windowMinutes}m`,
    severity: rule.severity,
    status: 'open',
    deduplicationKey,
    eventCount,
    startedAt: windowStart,
    lastSeenAt: logEvent.timestamp,
  });

  await createIncidentForAlert(alert, rule);
  return alert;
};

const evaluateLogEvent = async (logEventId) => {
  const logEvent = await LogEvent.findById(logEventId);

  if (!logEvent) {
    return [];
  }

  const rules = await AlertRule.find({
    organization: logEvent.organization,
    isEnabled: true,
    $or: [
      { service: logEvent.service },
      { service: { $exists: false } },
      { service: null },
    ],
  });

  const alerts = [];

  for (const rule of rules) {
    const alert = await evaluateRule(logEvent, rule);
    if (alert) {
      alerts.push(alert);
    }
  }

  return alerts;
};

module.exports = {
  createDeduplicationKey,
  matchingLevels,
  evaluateLogEvent,
};
