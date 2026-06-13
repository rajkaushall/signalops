const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
      index: true,
    },
    incident: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Incident',
      index: true,
    },
    alert: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Alert',
    },
    channel: {
      type: String,
      enum: ['slack', 'email'],
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'sent', 'failed'],
      default: 'pending',
    },
    destination: String,
    attempts: {
      type: Number,
      default: 0,
    },
    lastError: String,
    sentAt: Date,
  },
  { timestamps: true }
);

notificationSchema.index({ organization: 1, status: 1, channel: 1 });

module.exports = mongoose.model('Notification', notificationSchema);
