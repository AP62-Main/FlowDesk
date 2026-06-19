/**
 * Revision.js Model
 * Tracks client revision requests for projects.
 */

const mongoose = require('mongoose');

const attachmentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    url: { type: String, required: true },
  },
  { _id: true }
);

const commentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.Mixed }, // Can be User ObjectId or email string for clients
    text: { type: String, required: true, trim: true },
    role: { type: String, enum: ['freelancer', 'client', 'admin'], default: 'freelancer' },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const revisionSchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: [true, 'Project reference is required'],
      index: true,
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Client',
      required: [true, 'Client reference is required'],
    },
    freelancer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Freelancer reference is required'],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Revision title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    requestedBy: {
      type: mongoose.Schema.Types.Mixed, // User ObjectId or email string
      default: null,
    },
    status: {
      type: String,
      enum: ['pending', 'in-progress', 'completed', 'approved', 'rejected'],
      default: 'pending',
      index: true,
    },
    deadline: {
      type: Date,
      default: null,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    attachments: [attachmentSchema],
    comments: [commentSchema],
    revisionNumber: {
      type: Number,
      required: true,
      default: 1,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ── Indexes ──────────────────────────────────────────────────────────────────
revisionSchema.index({ project: 1, status: 1 });
revisionSchema.index({ freelancer: 1, status: 1 });

const Revision = mongoose.model('Revision', revisionSchema);

module.exports = Revision;
