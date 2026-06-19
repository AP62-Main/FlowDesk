const Client = require('../models/Client');
const Project = require('../models/Project');
const Invoice = require('../models/Invoice');
const asyncHandler = require('../utils/asyncHandler');
const { successResponse, errorResponse, paginationMeta } = require('../utils/apiResponse');
const { parsePagination, parseSort, buildSearchFilter } = require('../utils/queryHelper');
const logActivity = require('../helpers/logActivity');

exports.getClients = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const sort = parseSort(req.query);
  const freelancerId = req.user._id;

  const filter = { freelancer: freelancerId };
  if (req.query.status && req.query.status !== 'all') filter.status = req.query.status;
  if (req.query.tags) filter.tags = { $in: req.query.tags.split(',') };
  Object.assign(filter, buildSearchFilter(req.query.search, ['name', 'company', 'email']));

  const [clients, total] = await Promise.all([
    Client.find(filter).sort(sort).skip(skip).limit(limit),
    Client.countDocuments(filter),
  ]);

  return successResponse(res, 200, 'Clients fetched', { clients }, paginationMeta(total, page, limit));
});

exports.getClient = asyncHandler(async (req, res) => {
  const client = await Client.findOne({ _id: req.params.id, freelancer: req.user._id })
    .populate('projectHistory', 'title status budget deadline progress');

  if (!client) return errorResponse(res, 404, 'Client not found');
  return successResponse(res, 200, 'Client fetched', { client });
});

exports.createClient = asyncHandler(async (req, res) => {
  const client = await Client.create({ ...req.body, freelancer: req.user._id });
  await logActivity(req.user._id, 'created', 'client', client._id, `Created client ${client.name}`);
  return successResponse(res, 201, 'Client created', { client });
});

exports.updateClient = asyncHandler(async (req, res) => {
  const client = await Client.findOneAndUpdate(
    { _id: req.params.id, freelancer: req.user._id },
    req.body,
    { new: true, runValidators: true }
  );
  if (!client) return errorResponse(res, 404, 'Client not found');
  await logActivity(req.user._id, 'updated', 'client', client._id, `Updated client ${client.name}`);
  return successResponse(res, 200, 'Client updated', { client });
});

exports.archiveClient = asyncHandler(async (req, res) => {
  const client = await Client.findOneAndUpdate(
    { _id: req.params.id, freelancer: req.user._id },
    { status: 'archived' },
    { new: true }
  );
  if (!client) return errorResponse(res, 404, 'Client not found');
  return successResponse(res, 200, 'Client archived', { client });
});

exports.deleteClient = asyncHandler(async (req, res) => {
  const client = await Client.findOneAndDelete({ _id: req.params.id, freelancer: req.user._id });
  if (!client) return errorResponse(res, 404, 'Client not found');
  return successResponse(res, 200, 'Client deleted');
});

exports.addCommunicationLog = asyncHandler(async (req, res) => {
  const client = await Client.findOne({ _id: req.params.id, freelancer: req.user._id });
  if (!client) return errorResponse(res, 404, 'Client not found');

  const log = { ...req.body, createdBy: req.user._id };
  client.communicationLogs.unshift(log);
  await client.save();

  return successResponse(res, 201, 'Log added', { log: client.communicationLogs[0] });
});

exports.getCommunicationLogs = asyncHandler(async (req, res) => {
  const client = await Client.findOne({ _id: req.params.id, freelancer: req.user._id })
    .select('communicationLogs');
  if (!client) return errorResponse(res, 404, 'Client not found');
  return successResponse(res, 200, 'Logs fetched', { logs: client.communicationLogs });
});

exports.getClientStats = asyncHandler(async (req, res) => {
  const clientId = req.params.id;
  const [projects, invoices] = await Promise.all([
    Project.countDocuments({ client: clientId, freelancer: req.user._id }),
    Invoice.find({ client: clientId, freelancer: req.user._id }).select('total amountPaid status'),
  ]);

  const stats = {
    totalProjects: projects,
    totalInvoiced: invoices.reduce((s, i) => s + i.total, 0),
    totalPaid: invoices.reduce((s, i) => s + i.amountPaid, 0),
    pendingInvoices: invoices.filter((i) => !['paid', 'cancelled'].includes(i.status)).length,
  };

  return successResponse(res, 200, 'Stats fetched', { stats });
});
