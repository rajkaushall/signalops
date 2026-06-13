const env = process.env.NODE_ENV || 'development';
const isProduction = env === 'production';

const requireInProduction = (name, fallback) => {
  const value = process.env[name] || fallback;

  if (isProduction && !process.env[name]) {
    throw new Error(`Missing required production environment variable: ${name}`);
  }

  return value;
};

const config = {
  env,
  isTest: env === 'test',
  port: Number(process.env.PORT || 5000),
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
  mongoUri: requireInProduction('MONGODB_URI', 'mongodb://localhost:27017/signalops'),
  jwt: {
    accessSecret: requireInProduction('JWT_ACCESS_SECRET', 'dev_access_secret_change_me'),
    refreshSecret: requireInProduction('JWT_REFRESH_SECRET', 'dev_refresh_secret_change_me'),
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  },
  redis: {
    url: process.env.REDIS_URL || 'redis://localhost:6379',
  },
  openai: {
    apiKey: process.env.OPENAI_API_KEY || '',
  },
  slack: {
    webhookUrl: process.env.SLACK_WEBHOOK_URL || '',
  },
};

if (!Number.isInteger(config.port) || config.port <= 0) {
  throw new Error('PORT must be a positive integer');
}

module.exports = config;
