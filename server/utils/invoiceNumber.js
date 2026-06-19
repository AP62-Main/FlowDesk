/**
 * invoiceNumber.js
 * Sequential invoice number generator.
 * Format: FD-YYYY-XXXXXX (e.g., FD-2024-000001)
 */

const Invoice = require('../models/Invoice');

/**
 * Generate the next sequential invoice number.
 * Finds the highest existing invoice number and increments it.
 * Thread-safe via MongoDB's unique index on invoiceNumber.
 *
 * @returns {Promise<string>} Invoice number string e.g. "FD-2024-000042"
 */
const generateInvoiceNumber = async () => {
  const year = new Date().getFullYear();
  const prefix = `FD-${year}-`;

  // Find the last invoice for the current year
  const lastInvoice = await Invoice.findOne(
    { invoiceNumber: { $regex: `^${prefix}` } },
    { invoiceNumber: 1 },
    { sort: { invoiceNumber: -1 } }
  );

  let sequence = 1;

  if (lastInvoice && lastInvoice.invoiceNumber) {
    const parts = lastInvoice.invoiceNumber.split('-');
    const lastSeq = parseInt(parts[parts.length - 1], 10);
    if (!isNaN(lastSeq)) {
      sequence = lastSeq + 1;
    }
  }

  // Zero-pad to 6 digits
  const paddedSeq = String(sequence).padStart(6, '0');
  return `${prefix}${paddedSeq}`;
};

module.exports = { generateInvoiceNumber };
