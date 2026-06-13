const mongoose = require('mongoose');

const apiKeySchema = new mongoose.Schema(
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
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    keyHash: {
      type: String,
      required: true,
      unique: true,
      select: false,
    },
    keyPrefix: {
      type: String,
      required: true,
      index: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    lastUsedAt: Date,
    expiresAt: Date,
    revokedAt: Date,
  },
  { timestamps: true }
);

apiKeySchema.index({ organization: 1, service: 1 });
apiKeySchema.index({ revokedAt: 1, expiresAt: 1 });

module.exports = mongoose.model('ApiKey', apiKeySchema);
