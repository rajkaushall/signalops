const mongoose = require('mongoose');

const incidentTimelineSchema = new mongoose.Schema(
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
    eventType: {
      type: String,
      enum: [
        'incident_created',
        'status_changed',
        'alert_linked',
        'comment_added',
        'assignment_changed',
        'ai_analysis_requested',
        'ai_analysis_completed',
        'notification_sent',
        'postmortem_generated',
        'system_note',
      ],
      required: true,
    },
    actor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  { timestamps: true }
);

incidentTimelineSchema.index({ incident: 1, createdAt: 1 });

module.exports = mongoose.model('IncidentTimeline', incidentTimelineSchema);
