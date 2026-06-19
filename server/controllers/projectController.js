const Project = require('../models/Project');
const Client = require('../models/Client');
const asyncHandler = require('../utils/asyncHandler');
const { successResponse, errorResponse, paginationMeta } = require('../utils/apiResponse');
const { parsePagination, parseSort, buildSearchFilter } = require('../utils/queryHelper');
const logActivity = require('../helpers/logActivity');
const createNotification = require('../helpers/createNotification');

exports.getProjects = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const sort = parseSort(req.query, 'kanbanOrder', 'asc');

  const filter = { freelancer: req.user._id };
  if (req.query.status) filter.status = req.query.status;
  if (req.query.client) filter.client = req.query.client;
  Object.assign(filter, buildSearchFilter(req.query.search, ['title', 'description']));

  const [projects, total] = await Promise.all([
    Project.find(filter)
      .populate('client', 'name company email avatar')
      .sort(sort)
      .skip(skip)
      .limit(limit),
    Project.countDocuments(filter),
  ]);

  return successResponse(res, 200, 'Projects fetched', { projects }, paginationMeta(total, page, limit));
});

exports.getProject = asyncHandler(async (req, res) => {
  const project = await Project.findOne({ _id: req.params.id, freelancer: req.user._id })
    .populate('client', 'name company email phone')
    .populate('files')
    .populate('revisions');

  if (!project) return errorResponse(res, 404, 'Project not found');
  return successResponse(res, 200, 'Project fetched', { project });
});

exports.createProject = asyncHandler(async (req, res) => {
  const client = await Client.findOne({ _id: req.body.client, freelancer: req.user._id });
  if (!client) return errorResponse(res, 404, 'Client not found');

  const count = await Project.countDocuments({ freelancer: req.user._id, status: req.body.status || 'active' });
  const project = await Project.create({
    ...req.body,
    freelancer: req.user._id,
    kanbanOrder: count,
  });

  client.projectHistory.push(project._id);
  await client.save();

  await logActivity(req.user._id, 'created', 'project', project._id, `Created project ${project.title}`);
  return successResponse(res, 201, 'Project created', { project });
});

exports.updateProject = asyncHandler(async (req, res) => {
  const project = await Project.findOneAndUpdate(
    { _id: req.params.id, freelancer: req.user._id },
    req.body,
    { new: true, runValidators: true }
  ).populate('client', 'name company email');

  if (!project) return errorResponse(res, 404, 'Project not found');
  return successResponse(res, 200, 'Project updated', { project });
});

exports.updateStatus = asyncHandler(async (req, res) => {
  const { status, kanbanOrder } = req.body;
  const project = await Project.findOne({ _id: req.params.id, freelancer: req.user._id });
  if (!project) return errorResponse(res, 404, 'Project not found');

  if (status) project.status = status;
  if (kanbanOrder !== undefined) project.kanbanOrder = kanbanOrder;
  await project.save();

  return successResponse(res, 200, 'Status updated', { project });
});

exports.updateProgress = asyncHandler(async (req, res) => {
  const project = await Project.findOneAndUpdate(
    { _id: req.params.id, freelancer: req.user._id },
    { progress: req.body.progress },
    { new: true }
  );
  if (!project) return errorResponse(res, 404, 'Project not found');
  return successResponse(res, 200, 'Progress updated', { project });
});

exports.reorderKanban = asyncHandler(async (req, res) => {
  const { items } = req.body;
  if (!Array.isArray(items)) return errorResponse(res, 400, 'Items array required');

  await Promise.all(
    items.map(({ id, status, kanbanOrder }) =>
      Project.updateOne(
        { _id: id, freelancer: req.user._id },
        { status, kanbanOrder }
      )
    )
  );

  const projects = await Project.find({ freelancer: req.user._id })
    .populate('client', 'name company avatar')
    .sort({ kanbanOrder: 1 });

  return successResponse(res, 200, 'Kanban reordered', { projects });
});

exports.deleteProject = asyncHandler(async (req, res) => {
  const project = await Project.findOneAndDelete({ _id: req.params.id, freelancer: req.user._id });
  if (!project) return errorResponse(res, 404, 'Project not found');
  return successResponse(res, 200, 'Project deleted');
});

// Client portal: view assigned projects
exports.getClientProjects = asyncHandler(async (req, res) => {
  const clients = await Client.find({ email: req.user.email });
  const clientIds = clients.map((c) => c._id);

  const projects = await Project.find({ client: { $in: clientIds } })
    .populate('client', 'name company')
    .sort({ updatedAt: -1 });

  return successResponse(res, 200, 'Projects fetched', { projects });
});

exports.getClientProject = asyncHandler(async (req, res) => {
  const clients = await Client.find({ email: req.user.email });
  const clientIds = clients.map((c) => c._id);

  const project = await Project.findOne({ _id: req.params.id, client: { $in: clientIds } })
    .populate('client', 'name company email')
    .populate('files')
    .populate('revisions');

  if (!project) return errorResponse(res, 404, 'Project not found');
  return successResponse(res, 200, 'Project fetched', { project });
});
