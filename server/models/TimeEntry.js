/**
 * TimeEntry.js Model
 * Tracks billable and non-billable time spent on a project.
 */

const mongoose = require('mongoose');

const timeEntrySchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: [true, 'Project reference is required'],
      index: true,
    },
    freelancer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Freelancer reference is required'],
      index: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    startTime: {
      type: Date,
      required: [true, 'Start time is required'],
    },
    endTime: {
      type: Date,
      default: null,
    },
    duration: {
      type: Number,
      default: 0, // in minutes
      min: [0, 'Duration cannot be negative'],
    },
    isBillable: {
      type: Boolean,
      default: true,
    },
    hourlyRate: {
      type: Number,
      default: 0,
      min: [0, 'Hourly rate cannot be negative'],
    },
    amount: {
      type: Number,
      default: 0, // (duration / 60) * hourlyRate
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ── Pre-save: Auto-calculate duration and amount ─────────────────────────────
timeEntrySchema.pre('save', function (next) {
  if (this.startTime && this.endTime) {
    // Duration in minutes
    this.duration = Math.max(
      0,
      Math.round((this.endTime.getTime() - this.startTime.getTime()) / 60000)
    );
  }

  if (this.isBillable && this.hourlyRate > 0) {
    this.amount = parseFloat(((this.duration / 60) * this.hourlyRate).toFixed(2));
  } else {
    this.amount = 0;
  }

  next();
});

// ── Virtual: Duration in hours ────────────────────────────────────────────────
timeEntrySchema.virtual('durationHours').get(function () {
  return (this.duration / 60).toFixed(2);
});

// ── Indexes ──────────────────────────────────────────────────────────────────
timeEntrySchema.index({ project: 1, freelancer: 1 });
timeEntrySchema.index({ startTime: -1 });

const TimeEntry = mongoose.model('TimeEntry', timeEntrySchema);

module.exports = TimeEntry;
