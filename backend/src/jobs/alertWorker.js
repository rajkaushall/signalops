require('dotenv').config();
require('express-async-errors');

const { Worker } = require('bullmq');
const config = require('../config/env');
const { connectDB, disconnectDB } = require('../config/db');
const { ALERT_EVALUATION_QUEUE } = require('../common/services/queues');
const { getRedisConnection, closeRedisConnection } = require('../common/services/redis');
const { evaluateLogEvent } = require('./alertEvaluation.service');

let worker;

const startWorker = async () => {
  await connectDB();

  worker = new Worker(
    ALERT_EVALUATION_QUEUE,
    async (job) => evaluateLogEvent(job.data.logEventId),
    {
      connection: getRedisConnection(),
      concurrency: 5,
    }
  );

  worker.on('completed', (job) => {
    console.log(`Alert evaluation job ${job.id} completed`);
  });

  worker.on('failed', (job, error) => {
    console.error(`Alert evaluation job ${job?.id} failed:`, error.message);
  });

  console.log(`SignalOps alert worker running in ${config.env}`);
  return worker;
};

const shutdown = async () => {
  if (worker) {
    await worker.close();
  }

  await closeRedisConnection();
  await disconnectDB();
  process.exit(0);
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

if (require.main === module) {
  startWorker();
}

module.exports = {
  startWorker,
};
