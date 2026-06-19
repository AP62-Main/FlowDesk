const Client = require('../models/Client');
const Project = require('../models/Project');
const Invoice = require('../models/Invoice');
const Revision = require('../models/Revision');
const Payment = require('../models/Payment');
const asyncHandler = require('../utils/asyncHandler');
const { successResponse } = require('../utils/apiResponse');

exports.getStats = asyncHandler(async (req, res) => {
  const freelancerId = req.user._id;
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const nextWeek = new Date(now.getTime() + 7 * 86400000);

  const [
    activeClients,
    ongoingProjects,
    pendingInvoices,
    upcomingDeadlines,
    monthlyPayments,
    overdueInvoices,
    pendingRevisions,
    recentActivity,
  ] = await Promise.all([
    Client.countDocuments({ freelancer: freelancerId, status: 'active' }),
    Project.countDocuments({ freelancer: freelancerId, status: { $in: ['active', 'lead'] } }),
    Invoice.countDocuments({ freelancer: freelancerId, status: { $in: ['sent', 'partial', 'viewed'] } }),
    Project.find({
      freelancer: freelancerId,
      deadline: { $gte: now, $lte: nextWeek },
      status: { $ne: 'completed' },
    })
      .populate('client', 'name')
      .sort({ deadline: 1 })
      .limit(5),
    Payment.find({ freelancer: freelancerId, paidAt: { $gte: startOfMonth }, status: 'completed' }),
    Invoice.find({ freelancer: freelancerId, status: 'overdue' }).populate('client', 'name'),
    Revision.countDocuments({ freelancer: freelancerId, status: 'pending' }),
    require('../models/Activity').find({ user: freelancerId }).sort({ createdAt: -1 }).limit(8),
  ]);

  const revenueThisMonth = monthlyPayments.reduce((s, p) => s + p.amount, 0);

  return successResponse(res, 200, 'Dashboard stats', {
    stats: {
      activeClients,
      ongoingProjects,
      pendingInvoices,
      revenueThisMonth,
      overduePayments: overdueInvoices.length,
      overdueAmount: overdueInvoices.reduce((s, i) => s + i.amountDue, 0),
      pendingRevisions,
    },
    upcomingDeadlines,
    overdueInvoices,
    recentActivity,
  });
});

exports.globalSearch = asyncHandler(async (req, res) => {
  const q = req.query.q;
  if (!q || q.length < 2) {
    return successResponse(res, 200, 'Search results', { results: [] });
  }

  const regex = { $regex: q, $options: 'i' };
  const freelancerId = req.user._id;

  const [clients, projects, invoices, leads] = await Promise.all([
    Client.find({ freelancer: freelancerId, $or: [{ name: regex }, { company: regex }, { email: regex }] }).limit(5),
    Project.find({ freelancer: freelancerId, $or: [{ title: regex }, { description: regex }] }).limit(5),
    Invoice.find({ freelancer: freelancerId, invoiceNumber: regex }).limit(5),
    Lead.find({ freelancer: freelancerId, $or: [{ name: regex }, { company: regex }] }).limit(5),
  ]);

  const results = [
    ...clients.map((c) => ({ type: 'client', id: c._id, title: c.name, subtitle: c.company, link: `/clients/${c._id}` })),
    ...projects.map((p) => ({ type: 'project', id: p._id, title: p.title, subtitle: p.status, link: `/projects/${p._id}` })),
    ...invoices.map((i) => ({ type: 'invoice', id: i._id, title: i.invoiceNumber, subtitle: i.status, link: `/invoices/${i._id}` })),
    ...leads.map((l) => ({ type: 'lead', id: l._id, title: l.name, subtitle: l.stage, link: `/leads` })),
  ];

  return successResponse(res, 200, 'Search results', { results });
});

exports.draftEmail = asyncHandler(async (req, res) => {
  const { draftClientEmail } = require('../services/aiService');
  try {
    const draft = await draftClientEmail({
      freelancerName: req.user.name,
      ...req.body,
    });
    return successResponse(res, 200, 'Email drafted', { draft });
  } catch (_) {
    return successResponse(res, 503, 'AI unavailable', { draft: null });
  }
});

exports.generateContract = asyncHandler(async (req, res) => {
  const { generateContractDraft } = require('../services/aiService');
  const project = await Project.findOne({ _id: req.body.projectId, freelancer: req.user._id })
    .populate('client', 'name');

  if (!project) return successResponse(res, 404, 'Project not found');

  try {
    const contract = await generateContractDraft({
      title: project.title,
      description: project.description,
      budget: project.budget,
      currency: project.currency,
      deadline: project.deadline,
      freelancerName: req.user.name,
      clientName: project.client?.name,
      revisionLimit: project.revisionLimit,
    });
    return successResponse(res, 200, 'Contract generated', { contract });
  } catch (_) {
    return successResponse(res, 503, 'AI unavailable', { contract: null });
  }
});
