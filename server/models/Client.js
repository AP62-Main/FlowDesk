/**
 * Client.js Model
 * Represents a client belonging to a freelancer.
 * Tracks communication logs, project history, and financials.
 */

const mongoose = require('mongoose');

const communicationLogSchema = new mongoose.Schema(
  {
    date: { type: Date, required: true, default: Date.now },
    type: {
      type: String,
      enum: ['email', 'call', 'meeting', 'message', 'other'],
      required: true,
    },
    summary: { type: String, required: true, trim: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { _id: true, timestamps: false }
);

const addressSchema = new mongoose.Schema(
  {
    street: { type: String, trim: true, default: '' },
    city: { type: String, trim: true, default: '' },
    state: { type: String, trim: true, default: '' },
    country: { type: String, trim: true, default: '' },
    zip: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const clientSchema = new mongoose.Schema(
  {
    freelancer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Freelancer reference is required'],
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Client name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    company: {
      type: String,
      trim: true,
      default: null,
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
    avatar: {
      type: String,
      default: null,
    },
    tags: [{ type: String, trim: true }],
    status: {
      type: String,
      enum: ['active', 'archived', 'lead'],
      default: 'active',
      index: true,
    },
    notes: {
      type: String,
      maxlength: [2000, 'Notes cannot exceed 2000 characters'],
      default: '',
    },
    communicationLogs: [communicationLogSchema],
    projectHistory: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Project',
      },
    ],
    totalPaid: {
      type: Number,
      default: 0,
      min: 0,
    },
    pendingAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    currency: {
      type: String,
      default: 'USD',
      uppercase: true,
    },
    address: addressSchema,
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ── Indexes ──────────────────────────────────────────────────────────────────
clientSchema.index({ freelancer: 1, status: 1 });
clientSchema.index({ freelancer: 1, email: 1 });
clientSchema.index({ name: 'text', company: 'text', email: 'text' }); // Text search

const Client = mongoose.model('Client', clientSchema);

module.exports = Client;
