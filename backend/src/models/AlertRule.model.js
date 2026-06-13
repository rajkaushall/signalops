const mongoose = require('mongoose');

const alertRuleSchema = new mongoose.Schema(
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
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
    level: {
      type: String,
      enum: ['warn', 'error', 'critical'],
      default: 'error',
    },
    threshold: {
      type: Number,
      required: true,
      min: 1,
    },
    windowMinutes: {
      type: Number,
      required: true,
      min: 1,
      max: 1440,
    },
    severity: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium',
    },
    isEnabled: {
      type: Boolean,
      default: true,
      index: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

alertRuleSchema.index({ organization: 1, service: 1, isEnabled: 1 });

module.exports = mongoose.model('AlertRule', alertRuleSchema);
