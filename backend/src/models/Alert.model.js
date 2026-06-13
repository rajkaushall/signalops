const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema(
  {
    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
      index: true,
    },
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service',
      required: true,
      index: true,
    },
    rule: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AlertRule',
      required: true,
    },
    incident: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Incident',
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 240,
    },
    severity: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['open', 'acknowledged', 'resolved'],
      default: 'open',
      index: true,
    },
    deduplicationKey: {
      type: String,
      required: true,
      unique: true,
    },
    eventCount: {
      type: Number,
      default: 0,
    },
    startedAt: {
      type: Date,
      required: true,
    },
    lastSeenAt: {
      type: Date,
      required: true,
    },
    acknowledgedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    acknowledgedAt: Date,
    resolvedAt: Date,
  },
  { timestamps: true }
);

alertSchema.index({ organization: 1, service: 1, status: 1, severity: 1 });

module.exports = mongoose.model('Alert', alertSchema);
