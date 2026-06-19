/**
 * pdfService.js
 * PDFKit invoice generator — creates a polished, professional invoice PDF.
 * Returns a Buffer for email attachment or streaming to response.
 */

const PDFDocument = require('pdfkit');

// ── Color Palette ─────────────────────────────────────────────────────────────
const COLORS = {
  primary: '#6366f1',
  primaryDark: '#4f46e5',
  text: '#1a1a2e',
  muted: '#6b7280',
  light: '#f8f9fa',
  border: '#e5e7eb',
  white: '#ffffff',
  success: '#10b981',
  danger: '#ef4444',
};

/**
 * Draw a filled rectangle
 */
const drawRect = (doc, x, y, w, h, color) => {
  doc.rect(x, y, w, h).fill(color);
};

/**
 * Generate an invoice PDF buffer
 * @param {object} invoiceData - Full invoice data object
 * @returns {Promise<Buffer>} PDF as a Buffer
 */
const generateInvoicePDF = (invoiceData) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50, size: 'A4' });
      const buffers = [];

      doc.on('data', (chunk) => buffers.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(buffers)));
      doc.on('error', reject);

      const pageWidth = doc.page.width;
      const margin = 50;
      const contentWidth = pageWidth - margin * 2;

      // ── HEADER ────────────────────────────────────────────────────────────
      // Purple gradient header block
      drawRect(doc, 0, 0, pageWidth, 140, COLORS.primary);

      // Brand name
      doc
        .fillColor(COLORS.white)
        .font('Helvetica-Bold')
        .fontSize(28)
        .text('FlowDesk', margin, 36, { characterSpacing: -0.5 });

      doc
        .fillColor('rgba(255,255,255,0.75)')
        .font('Helvetica')
        .fontSize(11)
        .text('Freelancer CRM & Invoicing', margin, 68);

      // INVOICE label on right side
      doc
        .fillColor(COLORS.white)
        .font('Helvetica-Bold')
        .fontSize(32)
        .text('INVOICE', 0, 36, { align: 'right', width: pageWidth - margin });

      doc
        .fillColor('rgba(255,255,255,0.85)')
        .font('Helvetica')
        .fontSize(12)
        .text(invoiceData.invoiceNumber || 'N/A', 0, 80, { align: 'right', width: pageWidth - margin });

      // ── INVOICE META BAR ─────────────────────────────────────────────────
      const metaY = 155;
      doc.fillColor(COLORS.text).font('Helvetica-Bold').fontSize(10);

      // Issue Date
      doc.text('ISSUED DATE', margin, metaY);
      doc.font('Helvetica').fillColor(COLORS.muted).fontSize(11);
      doc.text(
        invoiceData.issuedDate
          ? new Date(invoiceData.issuedDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
          : new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
        margin,
        metaY + 16
      );

      // Due Date
      doc.fillColor(COLORS.text).font('Helvetica-Bold').fontSize(10);
      doc.text('DUE DATE', margin + 160, metaY);
      doc.font('Helvetica').fillColor(COLORS.muted).fontSize(11);
      doc.text(
        invoiceData.dueDate
          ? new Date(invoiceData.dueDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
          : 'Upon Receipt',
        margin + 160,
        metaY + 16
      );

      // Status badge
      const statusColors = {
        paid: COLORS.success,
        overdue: COLORS.danger,
        partial: '#f59e0b',
        sent: COLORS.primary,
        draft: COLORS.muted,
      };
      const statusColor = statusColors[invoiceData.status] || COLORS.muted;
      const statusText = (invoiceData.status || 'draft').toUpperCase();
      doc
        .roundedRect(pageWidth - margin - 80, metaY - 4, 80, 28, 6)
        .fill(statusColor);
      doc
        .fillColor(COLORS.white)
        .font('Helvetica-Bold')
        .fontSize(10)
        .text(statusText, pageWidth - margin - 80, metaY + 7, { width: 80, align: 'center' });

      // ── FROM / TO SECTION ────────────────────────────────────────────────
      const addrY = metaY + 60;
      const divY = addrY - 8;

      // Divider
      doc.moveTo(margin, divY).lineTo(pageWidth - margin, divY).strokeColor(COLORS.border).lineWidth(1).stroke();

      // FROM (Freelancer)
      doc.fillColor(COLORS.muted).font('Helvetica-Bold').fontSize(9).text('FROM', margin, addrY);
      doc.fillColor(COLORS.text).font('Helvetica-Bold').fontSize(13).text(
        invoiceData.freelancerName || 'Freelancer',
        margin,
        addrY + 14
      );
      doc.fillColor(COLORS.muted).font('Helvetica').fontSize(10);
      if (invoiceData.freelancerEmail) doc.text(invoiceData.freelancerEmail, margin, addrY + 32);
      if (invoiceData.freelancerPhone) doc.text(invoiceData.freelancerPhone, margin, addrY + 46);

      // TO (Client)
      const toX = margin + 260;
      doc.fillColor(COLORS.muted).font('Helvetica-Bold').fontSize(9).text('BILL TO', toX, addrY);
      doc.fillColor(COLORS.text).font('Helvetica-Bold').fontSize(13).text(
        invoiceData.clientName || 'Client',
        toX,
        addrY + 14
      );
      doc.fillColor(COLORS.muted).font('Helvetica').fontSize(10);
      if (invoiceData.clientCompany) doc.text(invoiceData.clientCompany, toX, addrY + 32);
      if (invoiceData.clientEmail) doc.text(invoiceData.clientEmail, toX, addrY + 46);

      // ── LINE ITEMS TABLE ─────────────────────────────────────────────────
      const tableTopY = addrY + 100;
      const colWidths = { desc: 240, qty: 70, rate: 100, amount: 90 };
      const colX = {
        desc: margin,
        qty: margin + colWidths.desc,
        rate: margin + colWidths.desc + colWidths.qty,
        amount: margin + colWidths.desc + colWidths.qty + colWidths.rate,
      };

      // Table header background
      drawRect(doc, margin, tableTopY, contentWidth, 30, COLORS.primary);

      doc.fillColor(COLORS.white).font('Helvetica-Bold').fontSize(9);
      doc.text('DESCRIPTION', colX.desc + 8, tableTopY + 10);
      doc.text('QTY', colX.qty, tableTopY + 10, { width: colWidths.qty, align: 'center' });
      doc.text('RATE', colX.rate, tableTopY + 10, { width: colWidths.rate, align: 'right' });
      doc.text('AMOUNT', colX.amount, tableTopY + 10, { width: colWidths.amount, align: 'right' });

      // Line items
      const items = invoiceData.lineItems || [];
      let rowY = tableTopY + 30;
      const rowH = 32;

      items.forEach((item, i) => {
        if (i % 2 === 1) {
          drawRect(doc, margin, rowY, contentWidth, rowH, COLORS.light);
        }
        doc.fillColor(COLORS.text).font('Helvetica').fontSize(10);
        doc.text(item.description || '', colX.desc + 8, rowY + 10, { width: colWidths.desc - 16 });
        doc.text(String(item.quantity || 0), colX.qty, rowY + 10, { width: colWidths.qty, align: 'center' });
        doc.text(
          `${invoiceData.currency || 'USD'} ${(item.rate || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
          colX.rate,
          rowY + 10,
          { width: colWidths.rate, align: 'right' }
        );
        doc.text(
          `${invoiceData.currency || 'USD'} ${(item.amount || item.quantity * item.rate || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
          colX.amount,
          rowY + 10,
          { width: colWidths.amount, align: 'right' }
        );
        rowY += rowH;
      });

      // Bottom table border
      doc.moveTo(margin, rowY).lineTo(pageWidth - margin, rowY).strokeColor(COLORS.border).lineWidth(1).stroke();

      // ── TOTALS ────────────────────────────────────────────────────────────
      const totalsX = pageWidth - margin - 220;
      let totalsY = rowY + 20;
      const totalsLabelWidth = 130;
      const totalsValueWidth = 90;

      const addTotalsRow = (label, value, bold = false, color = COLORS.text) => {
        doc
          .fillColor(bold ? color : COLORS.muted)
          .font(bold ? 'Helvetica-Bold' : 'Helvetica')
          .fontSize(bold ? 11 : 10)
          .text(label, totalsX, totalsY, { width: totalsLabelWidth });
        doc
          .fillColor(bold ? color : COLORS.text)
          .font(bold ? 'Helvetica-Bold' : 'Helvetica')
          .fontSize(bold ? 11 : 10)
          .text(value, totalsX + totalsLabelWidth, totalsY, { width: totalsValueWidth, align: 'right' });
        totalsY += 22;
      };

      const fmt = (n) => `${invoiceData.currency || 'USD'} ${(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}`;

      addTotalsRow('Subtotal', fmt(invoiceData.subtotal));
      if (invoiceData.discount > 0) addTotalsRow(`Discount (${invoiceData.discount}%)`, `-${fmt(invoiceData.discountAmount)}`);
      if (invoiceData.tax > 0) addTotalsRow(`Tax (${invoiceData.tax}%)`, fmt(invoiceData.taxAmount));

      // Total divider
      doc.moveTo(totalsX, totalsY).lineTo(pageWidth - margin, totalsY).strokeColor(COLORS.border).lineWidth(0.5).stroke();
      totalsY += 10;

      // Draw total highlight
      drawRect(doc, totalsX - 10, totalsY - 6, 220, 36, COLORS.primary);
      doc
        .fillColor(COLORS.white)
        .font('Helvetica-Bold')
        .fontSize(13)
        .text('TOTAL DUE', totalsX, totalsY + 6, { width: totalsLabelWidth });
      doc
        .text(fmt(invoiceData.total), totalsX + totalsLabelWidth, totalsY + 6, { width: totalsValueWidth, align: 'right' });

      totalsY += 50;

      if (invoiceData.amountPaid > 0) {
        addTotalsRow('Amount Paid', fmt(invoiceData.amountPaid), false, COLORS.success);
        doc.moveTo(totalsX, totalsY).lineTo(pageWidth - margin, totalsY).strokeColor(COLORS.border).lineWidth(0.5).stroke();
        totalsY += 10;
        addTotalsRow('Balance Due', fmt(invoiceData.amountDue), true, invoiceData.amountDue > 0 ? COLORS.danger : COLORS.success);
      }

      // ── NOTES & PAYMENT TERMS ─────────────────────────────────────────────
      const notesY = totalsY + 30;
      if (invoiceData.paymentTerms || invoiceData.notes) {
        doc.moveTo(margin, notesY - 10).lineTo(pageWidth - margin, notesY - 10).strokeColor(COLORS.border).lineWidth(1).stroke();
      }

      let notesCursor = notesY;
      if (invoiceData.paymentTerms) {
        doc.fillColor(COLORS.muted).font('Helvetica-Bold').fontSize(9).text('PAYMENT TERMS', margin, notesCursor);
        doc.fillColor(COLORS.text).font('Helvetica').fontSize(10).text(invoiceData.paymentTerms, margin, notesCursor + 14);
        notesCursor += 40;
      }

      if (invoiceData.notes) {
        doc.fillColor(COLORS.muted).font('Helvetica-Bold').fontSize(9).text('NOTES', margin, notesCursor);
        doc.fillColor(COLORS.text).font('Helvetica').fontSize(10).text(invoiceData.notes, margin, notesCursor + 14, { width: contentWidth });
      }

      // ── FOOTER ────────────────────────────────────────────────────────────
      const footerY = doc.page.height - 60;
      drawRect(doc, 0, footerY, pageWidth, 60, COLORS.light);
      doc
        .fillColor(COLORS.muted)
        .font('Helvetica')
        .fontSize(9)
        .text('Thank you for your business!', margin, footerY + 14, { align: 'center', width: contentWidth })
        .text(`Generated by FlowDesk • ${new Date().toLocaleDateString()}`, margin, footerY + 30, { align: 'center', width: contentWidth });

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
};

/**
 * Stream an invoice PDF directly to an Express response
 * @param {object} invoiceData
 * @param {Response} res
 */
const streamInvoicePDF = (invoiceData, res) => {
  const doc = new PDFDocument({ margin: 50, size: 'A4' });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="Invoice-${invoiceData.invoiceNumber || 'draft'}.pdf"`
  );

  doc.pipe(res);

  // Reuse the same content generation logic by internally creating and then streaming
  generateInvoicePDF(invoiceData).then((buffer) => {
    res.end(buffer);
  }).catch((err) => {
    res.status(500).json({ success: false, message: 'Failed to generate PDF' });
  });
};

module.exports = {
  generateInvoicePDF,
  streamInvoicePDF,
};
