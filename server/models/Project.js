/**
 * Project.js Model
 * Represents a freelance project with time tracking, revisions, and kanban ordering.
 */

const mongoose = require('mongoose');

const attachmentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    url: { type: String, required: true },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Project title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Client',
      required: [true, 'Client reference is required'],
      index: true,
    },
    freelancer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Freelancer reference is required'],
      index: true,
    },
    status: {
      type: String,
      enum: ['lead', 'active', 'paused', 'completed', 'cancelled'],
      default: 'active',
      index: true,
    },
    budget: {
      type: Number,
      default: 0,
      min: [0, 'Budget cannot be negative'],
    },
    currency: {
      type: String,
      default: 'USD',
      uppercase: true,
    },
    deadline: {
      type: Date,
      default: null,
    },
    startDate: {
      type: Date,
      default: Date.now,
    },
    progress: {
      type: Number,
      default: 0,
      min: [0, 'Progress cannot be less than 0'],
      max: [100, 'Progress cannot exceed 100'],
    },
    files: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'File',
      },
    ],
    revisions: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Revision',
      },
    ],
    revisionLimit: {
      type: Number,
      default: 3,
      min: [0, 'Revision limit cannot be negative'],
    },
    revisionCount: {
      type: Number,
      default: 0,
    },
    tags: [{ type: String, trim: true }],
    attachments: [attachmentSchema],
    timeEntries: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'TimeEntry',
      },
    ],
    totalTimeSpent: {
      type: Number,
      default: 0, // in minutes
    },
    kanbanOrder: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ── Virtuals ─────────────────────────────────────────────────────────────────
projectSchema.virtual('totalTimeSpentHours').get(function () {
  return (this.totalTimeSpent / 60).toFixed(2);
});

projectSchema.virtual('isOverdue').get(function () {
  if (!this.deadline) return false;
  return this.deadline < new Date() && this.status !== 'completed';
});

// ── Indexes ──────────────────────────────────────────────────────────────────
projectSchema.index({ freelancer: 1, status: 1 });
projectSchema.index({ client: 1 });
projectSchema.index({ deadline: 1 });
projectSchema.index({ kanbanOrder: 1 });
projectSchema.index({ title: 'text', description: 'text' }); // Text search

const Project = mongoose.model('Project', projectSchema);

module.exports = Project;
