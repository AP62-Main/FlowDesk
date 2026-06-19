/**
 * File.js Model
 * Represents an uploaded file with versioning, delivery tracking, and download logs.
 */

const mongoose = require('mongoose');

const versionSchema = new mongoose.Schema(
  {
    version: { type: Number, required: true },
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    uploadedAt: { type: Date, default: Date.now },
    size: { type: Number, default: 0 }, // in bytes
  },
  { _id: true }
);

const downloadLogSchema = new mongoose.Schema(
  {
    downloadedBy: {
      type: mongoose.Schema.Types.Mixed, // Can be User ObjectId or email string
      default: null,
    },
    downloadedAt: { type: Date, default: Date.now },
    ip: { type: String, default: null },
  },
  { _id: true }
);

const commentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    text: { type: String, required: true, trim: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const fileSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'File name is required'],
      trim: true,
    },
    originalName: {
      type: String,
      required: true,
      trim: true,
    },
    mimeType: {
      type: String,
      default: 'application/octet-stream',
    },
    size: {
      type: Number,
      default: 0, // in bytes
    },
    url: {
      type: String,
      required: [true, 'File URL is required'],
    },
    publicId: {
      type: String,
      required: true,
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      default: null,
      index: true,
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Client',
      default: null,
      index: true,
    },
    freelancer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ['video', 'source', 'export', 'document', 'image', 'other'],
      default: 'other',
    },
    version: {
      type: Number,
      default: 1,
    },
    versions: [versionSchema],
    isDelivered: {
      type: Boolean,
      default: false,
    },
    deliveredAt: {
      type: Date,
      default: null,
    },
    downloadLogs: [downloadLogSchema],
    comments: [commentSchema],
    tags: [{ type: String, trim: true }],
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ── Virtuals ─────────────────────────────────────────────────────────────────
fileSchema.virtual('downloadCount').get(function () {
  return this.downloadLogs.length;
});

fileSchema.virtual('sizeFormatted').get(function () {
  const bytes = this.size;
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
});

// ── Indexes ──────────────────────────────────────────────────────────────────
fileSchema.index({ freelancer: 1, project: 1 });
fileSchema.index({ isDelivered: 1 });

const File = mongoose.model('File', fileSchema);

module.exports = File;
