const mongoose = require('mongoose');

const incidentSchema = new mongoose.Schema(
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
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 240,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 4000,
    },
    severity: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['triggered', 'acknowledged', 'investigating', 'resolved', 'closed'],
      default: 'triggered',
      index: true,
    },
    sourceAlert: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Alert',
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    triggeredAt: {
      type: Date,
      default: Date.now,
    },
    acknowledgedAt: Date,
    investigatingAt: Date,
    resolvedAt: Date,
    closedAt: Date,
  },
  { timestamps: true }
);

incidentSchema.index({ organization: 1, service: 1, status: 1, severity: 1 });

module.exports = mongoose.model('Incident', incidentSchema);
