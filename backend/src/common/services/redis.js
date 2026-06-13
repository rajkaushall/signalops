const IORedis = require('ioredis');
const config = require('../../config/env');

let connection;

const getRedisConnection = () => {
  if (!connection) {
    connection = new IORedis(config.redis.url, {
      maxRetriesPerRequest: null,
      enableReadyCheck: false,
    });
  }

  return connection;
};

const closeRedisConnection = async () => {
  if (connection) {
    await connection.quit();
    connection = null;
  }
};

module.exports = {
  getRedisConnection,
  closeRedisConnection,
};
