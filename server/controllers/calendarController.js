const Project = require('../models/Project');
const Invoice = require('../models/Invoice');
const Lead = require('../models/Lead');
const asyncHandler = require('../utils/asyncHandler');
const { successResponse } = require('../utils/apiResponse');

exports.getEvents = asyncHandler(async (req, res) => {
  const { start, end } = req.query;
  const startDate = start ? new Date(start) : new Date(new Date().setDate(1));
  const endDate = end ? new Date(end) : new Date(new Date().setMonth(new Date().getMonth() + 2));

  const [projects, invoices, leads] = await Promise.all([
    Project.find({
      freelancer: req.user._id,
      deadline: { $gte: startDate, $lte: endDate },
    }).populate('client', 'name'),
    Invoice.find({
      freelancer: req.user._id,
      dueDate: { $gte: startDate, $lte: endDate },
    }).populate('client', 'name'),
    Lead.find({
      freelancer: req.user._id,
      followUpDate: { $gte: startDate, $lte: endDate },
    }),
  ]);

  const events = [
    ...projects.map((p) => ({
      id: p._id,
      title: p.title,
      start: p.deadline,
      end: p.deadline,
      type: 'project',
      color: '#7C3AED',
      resource: { client: p.client?.name, status: p.status },
    })),
    ...invoices.map((i) => ({
      id: i._id,
      title: `Invoice ${i.invoiceNumber}`,
      start: i.dueDate,
      end: i.dueDate,
      type: 'invoice',
      color: i.status === 'overdue' ? '#EF4444' : '#F59E0B',
      resource: { amount: i.amountDue, status: i.status },
    })),
    ...leads.map((l) => ({
      id: l._id,
      title: `Follow-up: ${l.name}`,
      start: l.followUpDate,
      end: l.followUpDate,
      type: 'followup',
      color: '#06B6D4',
      resource: { stage: l.stage },
    })),
  ];

  return successResponse(res, 200, 'Calendar events', { events });
});

exports.updateEvent = asyncHandler(async (req, res) => {
  const { id, type, start } = req.body;
  const date = new Date(start);

  let updated;
  switch (type) {
    case 'project':
      updated = await Project.findOneAndUpdate(
        { _id: id, freelancer: req.user._id },
        { deadline: date },
        { new: true }
      );
      break;
    case 'invoice':
      updated = await Invoice.findOneAndUpdate(
        { _id: id, freelancer: req.user._id },
        { dueDate: date },
        { new: true }
      );
      break;
    case 'followup':
      updated = await Lead.findOneAndUpdate(
        { _id: id, freelancer: req.user._id },
        { followUpDate: date },
        { new: true }
      );
      break;
    default:
      return successResponse(res, 400, 'Invalid event type');
  }

  return successResponse(res, 200, 'Event rescheduled', { event: updated });
});

exports.createMeeting = asyncHandler(async (req, res) => {
  const { title, date, notes, clientId } = req.body;

  const lead = await Lead.create({
    freelancer: req.user._id,
    name: title,
    notes: notes || 'Meeting scheduled',
    followUpDate: new Date(date),
    stage: 'contacted',
    source: 'other',
  });

  return successResponse(res, 201, 'Meeting created', {
    event: {
      id: lead._id,
      title,
      start: lead.followUpDate,
      end: lead.followUpDate,
      type: 'meeting',
      color: '#10B981',
    },
  });
});
