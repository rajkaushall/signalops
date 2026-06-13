const mongoose = require('mongoose');

const organizationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    members: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    }],
    plan: {
      type: String,
      enum: ['free', 'team', 'enterprise'],
      default: 'free',
    },
  },
  { timestamps: true }
);

organizationSchema.index({ owner: 1, name: 1 });

module.exports = mongoose.model('Organization', organizationSchema);
