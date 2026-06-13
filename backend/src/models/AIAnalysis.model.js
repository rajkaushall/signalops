const mongoose = require('mongoose');

const aiAnalysisSchema = new mongoose.Schema(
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
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ['rca', 'summary', 'postmortem'],
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed'],
      default: 'pending',
    },
    content: {
      type: String,
      default: '',
    },
    structuredContent: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    model: String,
    tokensUsed: {
      type: Number,
      default: 0,
    },
    errorMessage: String,
  },
  { timestamps: true }
);

aiAnalysisSchema.index({ incident: 1, type: 1, createdAt: -1 });

module.exports = mongoose.model('AIAnalysis', aiAnalysisSchema);
