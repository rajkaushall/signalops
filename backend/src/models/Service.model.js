const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema(
  {
    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
      index: true,
    },
    team: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Team',
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    slug: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
    environment: {
      type: String,
      enum: ['development', 'staging', 'production'],
      default: 'production',
    },
    status: {
      type: String,
      enum: ['operational', 'degraded', 'down', 'maintenance'],
      default: 'operational',
      index: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    metadata: {
      type: Map,
      of: String,
      default: {},
    },
  },
  { timestamps: true }
);

serviceSchema.index({ organization: 1, slug: 1 }, { unique: true });
serviceSchema.index({ organization: 1, status: 1 });

module.exports = mongoose.model('Service', serviceSchema);
