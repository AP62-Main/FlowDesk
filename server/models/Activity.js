/**
 * Activity.js Model
 * Activity log / audit trail for all major user actions across entities.
 */

const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
      index: true,
    },
    action: {
      type: String,
      required: [true, 'Action is required'],
      trim: true,
      // e.g., 'created', 'updated', 'deleted', 'sent', 'paid', 'uploaded'
    },
    entity: {
      type: String,
      enum: ['client', 'project', 'invoice', 'lead', 'file', 'revision', 'payment', 'user'],
      required: [true, 'Entity type is required'],
    },
    entityId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    description: {
      type: String,
      required: [true, 'Activity description is required'],
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// ── Indexes ──────────────────────────────────────────────────────────────────
activitySchema.index({ user: 1, createdAt: -1 });
activitySchema.index({ entity: 1, entityId: 1 });

// Auto-delete activities older than 180 days
activitySchema.index({ createdAt: 1 }, { expireAfterSeconds: 15552000 });

const Activity = mongoose.model('Activity', activitySchema);

module.exports = Activity;
