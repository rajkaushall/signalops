const config = require('../../config/env');
const LogEvent = require('../../models/LogEvent.model');
const { findValidApiKey } = require('../apiKeys/apiKey.service');
const { getAlertEvaluationQueue } = require('../../common/services/queues');
const { evaluateLogEvent } = require('../../jobs/alertEvaluation.service');

const ingestEvent = async (rawApiKey, payload) => {
  const apiKey = await findValidApiKey(rawApiKey);

  const logEvent = await LogEvent.create({
    organization: apiKey.organization,
    service: apiKey.service,
    apiKey: apiKey._id,
    level: payload.level,
    message: payload.message,
    source: payload.source,
    timestamp: payload.timestamp || new Date(),
    metadata: payload.metadata,
    requestId: payload.requestId,
  });

  if (config.isTest) {
    await evaluateLogEvent(logEvent._id);
  } else {
    await getAlertEvaluationQueue().add('evaluate-log-event', {
      logEventId: logEvent._id.toString(),
    });
  }

  return logEvent;
};

module.exports = {
  ingestEvent,
};
