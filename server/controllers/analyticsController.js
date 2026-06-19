const Invoice = require('../models/Invoice');
const Payment = require('../models/Payment');
const Client = require('../models/Client');
const Lead = require('../models/Lead');
const Project = require('../models/Project');
const TimeEntry = require('../models/TimeEntry');
const asyncHandler = require('../utils/asyncHandler');
const { successResponse } = require('../utils/apiResponse');
const { analyzeProfitMargin } = require('../services/aiService');

exports.getOverview = asyncHandler(async (req, res) => {
  const freelancerId = req.user._id;
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfYear = new Date(now.getFullYear(), 0, 1);

  const [
    monthlyPayments,
    yearlyPayments,
    clients,
    leads,
    projects,
    overdueInvoices,
  ] = await Promise.all([
    Payment.find({ freelancer: freelancerId, paidAt: { $gte: startOfMonth }, status: 'completed' }),
    Payment.find({ freelancer: freelancerId, paidAt: { $gte: startOfYear }, status: 'completed' }),
    Client.countDocuments({ freelancer: freelancerId, status: 'active' }),
    Lead.find({ freelancer: freelancerId }),
    Project.find({ freelancer: freelancerId }),
    Invoice.find({ freelancer: freelancerId, status: 'overdue' }),
  ]);

  const monthlyRevenue = monthlyPayments.reduce((s, p) => s + p.amount, 0);
  const yearlyRevenue = yearlyPayments.reduce((s, p) => s + p.amount, 0);

  const leadConversion = leads.length
    ? (leads.filter((l) => l.stage === 'closed').length / leads.length) * 100
    : 0;

  const avgProjectValue = projects.length
    ? projects.reduce((s, p) => s + p.budget, 0) / projects.length
    : 0;

  const activeClients = await Client.find({ freelancer: freelancerId, status: 'active' });
  const returningClients = activeClients.filter((c) => (c.projectHistory?.length || 0) > 1).length;
  const retentionRate = activeClients.length ? (returningClients / activeClients.length) * 100 : 0;

  const paidInvoices = await Invoice.find({ freelancer: freelancerId, status: 'paid', paidAt: { $exists: true } });
  let avgPaymentDelay = 0;
  if (paidInvoices.length) {
    const delays = paidInvoices
      .filter((i) => i.dueDate && i.paidAt)
      .map((i) => Math.max(0, (i.paidAt - i.dueDate) / 86400000));
    avgPaymentDelay = delays.length ? delays.reduce((a, b) => a + b, 0) / delays.length : 0;
  }

  return successResponse(res, 200, 'Analytics overview', {
    analytics: {
      monthlyRevenue,
      yearlyRevenue,
      activeClients: clients,
      leadConversion: Math.round(leadConversion),
      avgProjectValue: Math.round(avgProjectValue),
      retentionRate: Math.round(retentionRate),
      avgPaymentDelay: Math.round(avgPaymentDelay),
      overdueCount: overdueInvoices.length,
      overdueAmount: overdueInvoices.reduce((s, i) => s + i.amountDue, 0),
    },
  });
});

exports.getRevenueChart = asyncHandler(async (req, res) => {
  const months = 12;
  const data = [];
  const now = new Date();

  for (let i = months - 1; i >= 0; i--) {
    const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 0, 23, 59, 59);

    const payments = await Payment.find({
      freelancer: req.user._id,
      paidAt: { $gte: start, $lte: end },
      status: 'completed',
    });

    data.push({
      month: start.toLocaleString('en-US', { month: 'short', year: '2-digit' }),
      revenue: payments.reduce((s, p) => s + p.amount, 0),
      count: payments.length,
    });
  }

  return successResponse(res, 200, 'Revenue chart', { chart: data });
});

exports.getLeadConversion = asyncHandler(async (req, res) => {
  const stages = ['new', 'contacted', 'negotiation', 'proposal', 'closed', 'lost'];
  const data = await Promise.all(
    stages.map(async (stage) => ({
      stage,
      count: await Lead.countDocuments({ freelancer: req.user._id, stage }),
    }))
  );
  return successResponse(res, 200, 'Lead conversion', { chart: data });
});

exports.getProjectProfit = asyncHandler(async (req, res) => {
  const project = await Project.findOne({ _id: req.params.projectId, freelancer: req.user._id });
  if (!project) return successResponse(res, 404, 'Project not found');

  const timeEntries = await TimeEntry.find({ project: project._id });
  const billableAmount = timeEntries.reduce((s, t) => s + t.amount, 0);

  const analysis = {
    budget: project.budget,
    timeSpent: project.totalTimeSpent,
    billableAmount,
    profitMargin: project.budget > 0 ? ((project.budget - billableAmount) / project.budget) * 100 : 0,
  };

  try {
    const aiAnalysis = await analyzeProfitMargin({
      title: project.title,
      budget: project.budget,
      totalTimeSpent: project.totalTimeSpent,
      hourlyRate: req.user.freelancerProfile?.hourlyRate || 0,
      currency: project.currency,
    });
    analysis.aiInsights = aiAnalysis;
  } catch (_) {}

  return successResponse(res, 200, 'Profit analysis', { analysis });
});

exports.getProductivityScore = asyncHandler(async (req, res) => {
  const thirtyDaysAgo = new Date(Date.now() - 30 * 86400000);

  const [completedProjects, timeEntries, pendingRevisions] = await Promise.all([
    Project.countDocuments({ freelancer: req.user._id, status: 'completed', updatedAt: { $gte: thirtyDaysAgo } }),
    TimeEntry.find({ freelancer: req.user._id, startTime: { $gte: thirtyDaysAgo } }),
    require('../models/Revision').countDocuments({ freelancer: req.user._id, status: 'pending' }),
  ]);

  const hoursLogged = timeEntries.reduce((s, t) => s + t.duration, 0) / 60;
  const score = Math.min(100, Math.round(completedProjects * 15 + hoursLogged * 2 - pendingRevisions * 5));

  return successResponse(res, 200, 'Productivity score', {
    score: Math.max(0, score),
    completedProjects,
    hoursLogged: Math.round(hoursLogged * 10) / 10,
    pendingRevisions,
  });
});
