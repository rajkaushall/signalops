require('dotenv').config();
require('express-async-errors');

const app = require('./app');
const config = require('./config/env');
const { connectDB, disconnectDB } = require('./config/db');
const { closeQueues } = require('./common/services/queues');
const { closeRedisConnection } = require('./common/services/redis');

let server;

const startServer = async () => {
  await connectDB();

  server = app.listen(config.port, () => {
    console.log(`SignalOps API running in ${config.env} on port ${config.port}`);
  });

  return server;
};

const shutdown = async (exitCode = 0) => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }

  await closeQueues();
  await closeRedisConnection();
  await disconnectDB();
  process.exit(exitCode);
};

process.on('unhandledRejection', (err) => {
  console.error('UNHANDLED REJECTION! Shutting down...');
  console.error(err.name, err.message);
  shutdown(1);
});

process.on('uncaughtException', (err) => {
  console.error('UNCAUGHT EXCEPTION! Shutting down...');
  console.error(err.name, err.message);
  process.exit(1);
});

process.on('SIGTERM', () => {
  console.log('SIGTERM received. Shutting down gracefully.');
  shutdown(0);
});

if (require.main === module) {
  startServer();
}

module.exports = {
  startServer,
  shutdown,
};
