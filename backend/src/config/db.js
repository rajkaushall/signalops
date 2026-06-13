const mongoose = require('mongoose');
const config = require('./env');

const connectDB = async () => {
  mongoose.set('strictQuery', true);

  const connection = await mongoose.connect(config.mongoUri);
  console.log(`MongoDB connected: ${connection.connection.host}`);
  return connection;
};

const disconnectDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
};

mongoose.connection.on('disconnected', () => {
  if (!config.isTest) {
    console.warn('MongoDB disconnected');
  }
});

mongoose.connection.on('error', (error) => {
  console.error('MongoDB connection error:', error.message);
});

module.exports = {
  connectDB,
  disconnectDB,
};
