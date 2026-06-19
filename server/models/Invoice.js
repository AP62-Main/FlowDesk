/**
 * Invoice.js Model
 * Represents a client invoice with line items, tax, discounts, and payment tracking.
 */

const mongoose = require('mongoose');

const lineItemSchema = new mongoose.Schema(
  {
    description: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: [0, 'Quantity cannot be negative'], default: 1 },
    rate: { type: Number, required: true, min: [0, 'Rate cannot be negative'] },
    amount: { type: Number, required: true }, // quantity * rate
  },
  { _id: true }
);

const invoiceSchema = new mongoose.Schema(
  {
    invoiceNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    title: {
      type: String,
      trim: true,
      default: 'Invoice',
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Client',
      required: [true, 'Client reference is required'],
      index: true,
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      default: null,
    },
    freelancer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Freelancer reference is required'],
      index: true,
    },
    lineItems: {
      type: [lineItemSchema],
      default: [],
    },
    subtotal: { type: Number, default: 0 },
    tax: { type: Number, default: 0, min: 0, max: 100 }, // percentage
    taxAmount: { type: Number, default: 0 },
    discount: { type: Number, default: 0, min: 0, max: 100 }, // percentage
    discountAmount: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
    currency: { type: String, default: 'USD', uppercase: true },
    status: {
      type: String,
      enum: ['draft', 'sent', 'viewed', 'paid', 'partial', 'overdue', 'cancelled'],
      default: 'draft',
      index: true,
    },
    dueDate: { type: Date, default: null },
    issuedDate: { type: Date, default: Date.now },
    paymentTerms: {
      type: String,
      trim: true,
      default: 'Net 30',
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
    payments: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Payment',
      },
    ],
    amountPaid: { type: Number, default: 0 },
    amountDue: { type: Number, default: 0 },
    sentAt: { type: Date, default: null },
    viewedAt: { type: Date, default: null },
    paidAt: { type: Date, default: null },
    reminderSentAt: { type: Date, default: null },
    pdfUrl: { type: String, default: null },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ── Pre-save: Auto-calculate totals ─────────────────────────────────────────
invoiceSchema.pre('save', function (next) {
  // Calculate subtotal from line items
  this.subtotal = this.lineItems.reduce((sum, item) => {
    item.amount = item.quantity * item.rate;
    return sum + item.amount;
  }, 0);

  // Apply discount
  this.discountAmount = (this.subtotal * this.discount) / 100;
  const afterDiscount = this.subtotal - this.discountAmount;

  // Apply tax
  this.taxAmount = (afterDiscount * this.tax) / 100;

  // Calculate total
  this.total = afterDiscount + this.taxAmount;

  // Amount due
  this.amountDue = Math.max(0, this.total - this.amountPaid);

  next();
});

// ── Virtual: Is overdue? ─────────────────────────────────────────────────────
invoiceSchema.virtual('isOverdue').get(function () {
  return (
    this.dueDate &&
    this.dueDate < new Date() &&
    !['paid', 'cancelled'].includes(this.status)
  );
});

// ── Indexes ──────────────────────────────────────────────────────────────────
invoiceSchema.index({ freelancer: 1, status: 1 });
invoiceSchema.index({ client: 1 });
invoiceSchema.index({ dueDate: 1 });
invoiceSchema.index({ invoiceNumber: 1 });

const Invoice = mongoose.model('Invoice', invoiceSchema);

module.exports = Invoice;
