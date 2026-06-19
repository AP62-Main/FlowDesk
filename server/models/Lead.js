/**
 * Lead.js Model
 * Represents a sales lead with pipeline stages, follow-ups, and conversion tracking.
 */

const mongoose = require('mongoose');

const followUpNoteSchema = new mongoose.Schema(
  {
    date: { type: Date, required: true, default: Date.now },
    note: { type: String, required: true, trim: true },
  },
  { _id: true }
);

const leadSchema = new mongoose.Schema(
  {
    freelancer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Freelancer reference is required'],
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Lead name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
      default: null,
    },
    phone: {
      type: String,
      trim: true,
      default: null,
    },
    company: {
      type: String,
      trim: true,
      default: null,
    },
    source: {
      type: String,
      enum: ['instagram', 'upwork', 'fiverr', 'referral', 'website', 'linkedin', 'other'],
      default: 'other',
    },
    stage: {
      type: String,
      enum: ['new', 'contacted', 'negotiation', 'proposal', 'closed', 'lost'],
      default: 'new',
      index: true,
    },
    value: {
      type: Number,
      default: 0,
      min: [0, 'Lead value cannot be negative'],
    },
    currency: {
      type: String,
      default: 'USD',
      uppercase: true,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [2000, 'Notes cannot exceed 2000 characters'],
      default: '',
    },
    followUpDate: {
      type: Date,
      default: null,
    },
    followUpNotes: [followUpNoteSchema],
    tags: [{ type: String, trim: true }],
    convertedToClient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Client',
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ── Virtuals ─────────────────────────────────────────────────────────────────
leadSchema.virtual('isConverted').get(function () {
  return !!this.convertedToClient;
});

leadSchema.virtual('followUpDue').get(function () {
  return this.followUpDate && this.followUpDate <= new Date();
});

// ── Indexes ──────────────────────────────────────────────────────────────────
leadSchema.index({ freelancer: 1, stage: 1 });
leadSchema.index({ followUpDate: 1 });
leadSchema.index({ name: 'text', email: 'text', company: 'text' }); // Text search

const Lead = mongoose.model('Lead', leadSchema);

module.exports = Lead;
