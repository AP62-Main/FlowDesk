const Lead = require('../models/Lead');
const Client = require('../models/Client');
const asyncHandler = require('../utils/asyncHandler');
const { successResponse, errorResponse, paginationMeta } = require('../utils/apiResponse');
const { parsePagination, parseSort, buildSearchFilter } = require('../utils/queryHelper');
const { suggestFollowUp } = require('../services/aiService');
const logActivity = require('../helpers/logActivity');

exports.getLeads = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const sort = parseSort(req.query);

  const filter = { freelancer: req.user._id };
  if (req.query.stage) filter.stage = req.query.stage;
  Object.assign(filter, buildSearchFilter(req.query.search, ['name', 'company', 'email']));

  const [leads, total] = await Promise.all([
    Lead.find(filter).sort(sort).skip(skip).limit(limit),
    Lead.countDocuments(filter),
  ]);

  return successResponse(res, 200, 'Leads fetched', { leads }, paginationMeta(total, page, limit));
});

exports.getLead = asyncHandler(async (req, res) => {
  const lead = await Lead.findOne({ _id: req.params.id, freelancer: req.user._id });
  if (!lead) return errorResponse(res, 404, 'Lead not found');
  return successResponse(res, 200, 'Lead fetched', { lead });
});

exports.createLead = asyncHandler(async (req, res) => {
  const lead = await Lead.create({ ...req.body, freelancer: req.user._id });
  await logActivity(req.user._id, 'created', 'lead', lead._id, `Created lead ${lead.name}`);
  return successResponse(res, 201, 'Lead created', { lead });
});

exports.updateLead = asyncHandler(async (req, res) => {
  const lead = await Lead.findOneAndUpdate(
    { _id: req.params.id, freelancer: req.user._id },
    req.body,
    { new: true, runValidators: true }
  );
  if (!lead) return errorResponse(res, 404, 'Lead not found');
  return successResponse(res, 200, 'Lead updated', { lead });
});

exports.updateStage = asyncHandler(async (req, res) => {
  const lead = await Lead.findOneAndUpdate(
    { _id: req.params.id, freelancer: req.user._id },
    { stage: req.body.stage },
    { new: true }
  );
  if (!lead) return errorResponse(res, 404, 'Lead not found');
  return successResponse(res, 200, 'Stage updated', { lead });
});

exports.addFollowUp = asyncHandler(async (req, res) => {
  const lead = await Lead.findOne({ _id: req.params.id, freelancer: req.user._id });
  if (!lead) return errorResponse(res, 404, 'Lead not found');

  lead.followUpNotes.push({ note: req.body.note, date: req.body.date || new Date() });
  if (req.body.followUpDate) lead.followUpDate = req.body.followUpDate;
  await lead.save();

  return successResponse(res, 200, 'Follow-up added', { lead });
});

exports.convertToClient = asyncHandler(async (req, res) => {
  const lead = await Lead.findOne({ _id: req.params.id, freelancer: req.user._id });
  if (!lead) return errorResponse(res, 404, 'Lead not found');
  if (lead.convertedToClient) return errorResponse(res, 400, 'Lead already converted');

  const client = await Client.create({
    freelancer: req.user._id,
    name: lead.name,
    company: lead.company,
    email: lead.email,
    phone: lead.phone,
    tags: lead.tags,
    status: 'active',
    notes: lead.notes,
  });

  lead.stage = 'closed';
  lead.convertedToClient = client._id;
  await lead.save();

  return successResponse(res, 200, 'Lead converted', { lead, client });
});

exports.deleteLead = asyncHandler(async (req, res) => {
  const lead = await Lead.findOneAndDelete({ _id: req.params.id, freelancer: req.user._id });
  if (!lead) return errorResponse(res, 404, 'Lead not found');
  return successResponse(res, 200, 'Lead deleted');
});

exports.suggestFollowUp = asyncHandler(async (req, res) => {
  const lead = await Lead.findOne({ _id: req.params.id, freelancer: req.user._id });
  if (!lead) return errorResponse(res, 404, 'Lead not found');

  try {
    const suggestion = await suggestFollowUp({
      name: lead.name,
      company: lead.company,
      stage: lead.stage,
      source: lead.source,
      notes: lead.notes,
      lastContact: lead.updatedAt,
    });
    return successResponse(res, 200, 'Suggestion generated', { suggestion });
  } catch (err) {
    return errorResponse(res, 503, 'AI service unavailable');
  }
});

exports.getPipeline = asyncHandler(async (req, res) => {
  const stages = ['new', 'contacted', 'negotiation', 'proposal', 'closed', 'lost'];
  const pipeline = {};

  await Promise.all(
    stages.map(async (stage) => {
      pipeline[stage] = await Lead.find({ freelancer: req.user._id, stage }).sort({ updatedAt: -1 });
    })
  );

  return successResponse(res, 200, 'Pipeline fetched', { pipeline });
});
