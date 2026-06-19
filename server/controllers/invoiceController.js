const Invoice = require('../models/Invoice');
const Payment = require('../models/Payment');
const Client = require('../models/Client');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const { successResponse, errorResponse, paginationMeta } = require('../utils/apiResponse');
const { parsePagination, parseSort, buildSearchFilter } = require('../utils/queryHelper');
const { generateInvoiceNumber } = require('../utils/invoiceNumber');
const { generateInvoicePDF } = require('../services/pdfService');
const { sendInvoiceEmail, sendInvoiceReminderEmail } = require('../services/emailService');
const { notifyInvoicePaid } = require('../services/socketService');
const createNotification = require('../helpers/createNotification');
const logActivity = require('../helpers/logActivity');

exports.getInvoices = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const sort = parseSort(req.query);

  const filter = { freelancer: req.user._id };
  if (req.query.status) filter.status = req.query.status;
  if (req.query.client) filter.client = req.query.client;
  Object.assign(filter, buildSearchFilter(req.query.search, ['invoiceNumber', 'title']));

  const [invoices, total] = await Promise.all([
    Invoice.find(filter)
      .populate('client', 'name company email')
      .populate('project', 'title')
      .sort(sort)
      .skip(skip)
      .limit(limit),
    Invoice.countDocuments(filter),
  ]);

  return successResponse(res, 200, 'Invoices fetched', { invoices }, paginationMeta(total, page, limit));
});

exports.getInvoice = asyncHandler(async (req, res) => {
  const filter = req.user.role === 'client'
    ? { _id: req.params.id }
    : { _id: req.params.id, freelancer: req.user._id };

  const invoice = await Invoice.findOne(filter)
    .populate('client', 'name company email phone')
    .populate('project', 'title')
    .populate('payments');

  if (!invoice) return errorResponse(res, 404, 'Invoice not found');
  return successResponse(res, 200, 'Invoice fetched', { invoice });
});

exports.createInvoice = asyncHandler(async (req, res) => {
  const invoiceNumber = await generateInvoiceNumber();
  const invoice = await Invoice.create({
    ...req.body,
    invoiceNumber,
    freelancer: req.user._id,
  });

  await logActivity(req.user._id, 'created', 'invoice', invoice._id, `Created invoice ${invoiceNumber}`);
  return successResponse(res, 201, 'Invoice created', { invoice });
});

exports.updateInvoice = asyncHandler(async (req, res) => {
  const invoice = await Invoice.findOne({ _id: req.params.id, freelancer: req.user._id });
  if (!invoice) return errorResponse(res, 404, 'Invoice not found');
  if (invoice.status === 'paid') return errorResponse(res, 400, 'Cannot edit paid invoice');

  Object.assign(invoice, req.body);
  await invoice.save();

  return successResponse(res, 200, 'Invoice updated', { invoice });
});

exports.deleteInvoice = asyncHandler(async (req, res) => {
  const invoice = await Invoice.findOneAndDelete({ _id: req.params.id, freelancer: req.user._id });
  if (!invoice) return errorResponse(res, 404, 'Invoice not found');
  return successResponse(res, 200, 'Invoice deleted');
});

exports.sendInvoice = asyncHandler(async (req, res) => {
  const invoice = await Invoice.findOne({ _id: req.params.id, freelancer: req.user._id })
    .populate('client', 'name email')
    .populate('project', 'title');

  if (!invoice) return errorResponse(res, 404, 'Invoice not found');
  if (!invoice.client?.email) return errorResponse(res, 400, 'Client has no email');

  const freelancer = await User.findById(req.user._id);
  const pdfData = {
    ...invoice.toObject(),
    freelancerName: freelancer.name,
    freelancerEmail: freelancer.email,
    clientName: invoice.client.name,
    clientEmail: invoice.client.email,
  };

  const pdfBuffer = await generateInvoicePDF(pdfData);

  await sendInvoiceEmail(
    {
      clientEmail: invoice.client.email,
      clientName: invoice.client.name,
      freelancerName: freelancer.name,
      invoiceNumber: invoice.invoiceNumber,
      total: invoice.total,
      currency: invoice.currency,
      dueDate: invoice.dueDate,
      notes: invoice.notes,
      invoiceId: invoice._id,
    },
    pdfBuffer
  );

  invoice.status = 'sent';
  invoice.sentAt = new Date();
  await invoice.save();

  return successResponse(res, 200, 'Invoice sent', { invoice });
});

exports.markPaid = asyncHandler(async (req, res) => {
  const invoice = await Invoice.findOne({ _id: req.params.id, freelancer: req.user._id });
  if (!invoice) return errorResponse(res, 404, 'Invoice not found');

  invoice.status = 'paid';
  invoice.amountPaid = invoice.total;
  invoice.amountDue = 0;
  invoice.paidAt = new Date();
  await invoice.save();

  await Client.findByIdAndUpdate(invoice.client, {
    $inc: { totalPaid: invoice.total, pendingAmount: -invoice.amountDue },
  });

  notifyInvoicePaid(req.user._id, invoice._id, {
    invoiceNumber: invoice.invoiceNumber,
    amount: invoice.total,
    currency: invoice.currency,
  });

  await createNotification(req.user._id, {
    type: 'invoice_paid',
    title: 'Invoice Paid',
    message: `Invoice ${invoice.invoiceNumber} marked as paid`,
    link: `/invoices/${invoice._id}`,
  });

  return successResponse(res, 200, 'Invoice marked paid', { invoice });
});

exports.addPartialPayment = asyncHandler(async (req, res) => {
  const { amount, method = 'bank_transfer', notes } = req.body;
  const invoice = await Invoice.findOne({ _id: req.params.id, freelancer: req.user._id });
  if (!invoice) return errorResponse(res, 404, 'Invoice not found');

  const payment = await Payment.create({
    invoice: invoice._id,
    freelancer: req.user._id,
    client: invoice.client,
    amount,
    method,
    notes,
    currency: invoice.currency,
  });

  invoice.payments.push(payment._id);
  invoice.amountPaid += amount;
  invoice.amountDue = Math.max(0, invoice.total - invoice.amountPaid);
  invoice.status = invoice.amountDue <= 0 ? 'paid' : 'partial';
  if (invoice.status === 'paid') invoice.paidAt = new Date();
  await invoice.save();

  await Client.findByIdAndUpdate(invoice.client, { $inc: { totalPaid: amount } });

  return successResponse(res, 200, 'Payment recorded', { invoice, payment });
});

exports.getInvoicePDF = asyncHandler(async (req, res) => {
  const invoice = await Invoice.findOne({ _id: req.params.id, freelancer: req.user._id })
    .populate('client', 'name company email');

  if (!invoice) return errorResponse(res, 404, 'Invoice not found');

  const freelancer = await User.findById(req.user._id);
  const pdfBuffer = await generateInvoicePDF({
    ...invoice.toObject(),
    freelancerName: freelancer.name,
    freelancerEmail: freelancer.email,
    clientName: invoice.client?.name,
    clientCompany: invoice.client?.company,
    clientEmail: invoice.client?.email,
  });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `inline; filename="Invoice-${invoice.invoiceNumber}.pdf"`);
  return res.send(pdfBuffer);
});

exports.sendReminder = asyncHandler(async (req, res) => {
  const invoice = await Invoice.findOne({ _id: req.params.id, freelancer: req.user._id })
    .populate('client', 'name email');

  if (!invoice) return errorResponse(res, 404, 'Invoice not found');

  await sendInvoiceReminderEmail({
    clientEmail: invoice.client.email,
    clientName: invoice.client.name,
    invoiceNumber: invoice.invoiceNumber,
    amountDue: invoice.amountDue,
    currency: invoice.currency,
    dueDate: invoice.dueDate,
    isOverdue: invoice.dueDate && invoice.dueDate < new Date(),
    invoiceId: invoice._id,
  });

  invoice.reminderSentAt = new Date();
  if (invoice.dueDate && invoice.dueDate < new Date()) invoice.status = 'overdue';
  await invoice.save();

  return successResponse(res, 200, 'Reminder sent', { invoice });
});

exports.getClientInvoices = asyncHandler(async (req, res) => {
  const clients = await Client.find({ email: req.user.email });
  const clientIds = clients.map((c) => c._id);

  const invoices = await Invoice.find({ client: { $in: clientIds } })
    .populate('project', 'title')
    .sort({ createdAt: -1 });

  return successResponse(res, 200, 'Invoices fetched', { invoices });
});
