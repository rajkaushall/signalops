const { Queue } = require('bullmq');
const { getRedisConnection } = require('./redis');

const ALERT_EVALUATION_QUEUE = 'alert-evaluation';

let alertEvaluationQueue;

const getAlertEvaluationQueue = () => {
  if (!alertEvaluationQueue) {
    alertEvaluationQueue = new Queue(ALERT_EVALUATION_QUEUE, {
      connection: getRedisConnection(),
      defaultJobOptions: {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 1000,
        },
        removeOnComplete: 500,
        removeOnFail: 1000,
      },
    });
  }

  return alertEvaluationQueue;
};

const closeQueues = async () => {
  if (alertEvaluationQueue) {
    await alertEvaluationQueue.close();
    alertEvaluationQueue = null;
  }
};

module.exports = {
  ALERT_EVALUATION_QUEUE,
  getAlertEvaluationQueue,
  closeQueues,
};
