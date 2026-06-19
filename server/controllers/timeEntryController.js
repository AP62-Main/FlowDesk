const TimeEntry = require('../models/TimeEntry');
const Project = require('../models/Project');
const asyncHandler = require('../utils/asyncHandler');
const { successResponse, errorResponse } = require('../utils/apiResponse');

exports.getTimeEntries = asyncHandler(async (req, res) => {
  const filter = { freelancer: req.user._id };
  if (req.query.project) filter.project = req.query.project;

  const entries = await TimeEntry.find(filter).populate('project', 'title').sort({ startTime: -1 });
  return successResponse(res, 200, 'Time entries fetched', { entries });
});

exports.startTimer = asyncHandler(async (req, res) => {
  const project = await Project.findOne({ _id: req.body.projectId, freelancer: req.user._id });
  if (!project) return errorResponse(res, 404, 'Project not found');

  const active = await TimeEntry.findOne({ freelancer: req.user._id, endTime: null });
  if (active) return errorResponse(res, 400, 'Timer already running');

  const entry = await TimeEntry.create({
    project: project._id,
    freelancer: req.user._id,
    description: req.body.description || '',
    startTime: new Date(),
    isBillable: req.body.isBillable !== false,
    hourlyRate: req.body.hourlyRate || req.user.freelancerProfile?.hourlyRate || 0,
  });

  return successResponse(res, 201, 'Timer started', { entry });
});

exports.stopTimer = asyncHandler(async (req, res) => {
  const entry = await TimeEntry.findOne({ _id: req.params.id, freelancer: req.user._id, endTime: null });
  if (!entry) return errorResponse(res, 404, 'Active timer not found');

  entry.endTime = new Date();
  await entry.save();

  const project = await Project.findById(entry.project);
  if (project) {
    project.totalTimeSpent += entry.duration;
    project.timeEntries.push(entry._id);
    await project.save();
  }

  return successResponse(res, 200, 'Timer stopped', { entry });
});

exports.createEntry = asyncHandler(async (req, res) => {
  const entry = await TimeEntry.create({
    ...req.body,
    freelancer: req.user._id,
  });

  if (entry.project && entry.duration) {
    await Project.findByIdAndUpdate(entry.project, {
      $inc: { totalTimeSpent: entry.duration },
      $push: { timeEntries: entry._id },
    });
  }

  return successResponse(res, 201, 'Entry created', { entry });
});

exports.deleteEntry = asyncHandler(async (req, res) => {
  const entry = await TimeEntry.findOneAndDelete({ _id: req.params.id, freelancer: req.user._id });
  if (!entry) return errorResponse(res, 404, 'Entry not found');
  return successResponse(res, 200, 'Entry deleted');
});

exports.getActiveTimer = asyncHandler(async (req, res) => {
  const entry = await TimeEntry.findOne({ freelancer: req.user._id, endTime: null })
    .populate('project', 'title');
  return successResponse(res, 200, 'Active timer', { entry });
});
