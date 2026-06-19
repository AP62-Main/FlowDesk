const Revision = require('../models/Revision');
const Project = require('../models/Project');
const asyncHandler = require('../utils/asyncHandler');
const { successResponse, errorResponse, paginationMeta } = require('../utils/apiResponse');
const { parsePagination } = require('../utils/queryHelper');
const { sendRevisionRequestedEmail } = require('../services/emailService');
const { notifyRevisionRequested } = require('../services/socketService');
const createNotification = require('../helpers/createNotification');
const logActivity = require('../helpers/logActivity');

exports.getRevisions = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const filter = { freelancer: req.user._id };
  if (req.query.project) filter.project = req.query.project;
  if (req.query.status) filter.status = req.query.status;

  const [revisions, total] = await Promise.all([
    Revision.find(filter)
      .populate('project', 'title')
      .populate('client', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Revision.countDocuments(filter),
  ]);

  return successResponse(res, 200, 'Revisions fetched', { revisions }, paginationMeta(total, page, limit));
});

exports.getRevision = asyncHandler(async (req, res) => {
  const revision = await Revision.findOne({ _id: req.params.id, freelancer: req.user._id })
    .populate('project', 'title revisionLimit revisionCount')
    .populate('client', 'name email');

  if (!revision) return errorResponse(res, 404, 'Revision not found');
  return successResponse(res, 200, 'Revision fetched', { revision });
});

exports.createRevision = asyncHandler(async (req, res) => {
  const project = await Project.findOne({ _id: req.body.project, freelancer: req.user._id });
  if (!project) return errorResponse(res, 404, 'Project not found');

  if (project.revisionCount >= project.revisionLimit) {
    return errorResponse(res, 400, 'Revision limit reached for this project');
  }

  const revisionNumber = project.revisionCount + 1;
  const revision = await Revision.create({
    ...req.body,
    project: project._id,
    client: project.client,
    freelancer: req.user._id,
    revisionNumber,
    requestedBy: req.user._id,
  });

  project.revisions.push(revision._id);
  project.revisionCount = revisionNumber;
  await project.save();

  notifyRevisionRequested(req.user._id, revision._id, {
    title: revision.title,
    projectTitle: project.title,
  });

  await createNotification(req.user._id, {
    type: 'revision_requested',
    title: 'Revision Requested',
    message: `${revision.title} for ${project.title}`,
    link: `/projects/${project._id}`,
    metadata: { revisionId: revision._id },
  });

  await logActivity(req.user._id, 'created', 'revision', revision._id, `Requested revision: ${revision.title}`);
  return successResponse(res, 201, 'Revision created', { revision });
});

exports.updateRevision = asyncHandler(async (req, res) => {
  const revision = await Revision.findOneAndUpdate(
    { _id: req.params.id, freelancer: req.user._id },
    req.body,
    { new: true, runValidators: true }
  );
  if (!revision) return errorResponse(res, 404, 'Revision not found');
  return successResponse(res, 200, 'Revision updated', { revision });
});

exports.approveRevision = asyncHandler(async (req, res) => {
  const revision = await Revision.findOne({ _id: req.params.id });
  if (!revision) return errorResponse(res, 404, 'Revision not found');

  revision.status = req.body.approved === false ? 'rejected' : 'approved';
  if (revision.status === 'approved') revision.completedAt = new Date();
  await revision.save();

  return successResponse(res, 200, 'Revision updated', { revision });
});

exports.addComment = asyncHandler(async (req, res) => {
  const revision = await Revision.findOne({ _id: req.params.id });
  if (!revision) return errorResponse(res, 404, 'Revision not found');

  revision.comments.push({
    user: req.user._id,
    text: req.body.text,
    role: req.user.role,
  });
  await revision.save();

  return successResponse(res, 201, 'Comment added', { revision });
});

exports.deleteRevision = asyncHandler(async (req, res) => {
  const revision = await Revision.findOneAndDelete({ _id: req.params.id, freelancer: req.user._id });
  if (!revision) return errorResponse(res, 404, 'Revision not found');
  return successResponse(res, 200, 'Revision deleted');
});

// Client portal: request revision
exports.clientCreateRevision = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.body.project);
  if (!project) return errorResponse(res, 404, 'Project not found');

  if (project.revisionCount >= project.revisionLimit) {
    return errorResponse(res, 400, 'Revision limit reached');
  }

  const revisionNumber = project.revisionCount + 1;
  const revision = await Revision.create({
    title: req.body.title,
    description: req.body.description,
    project: project._id,
    client: project.client,
    freelancer: project.freelancer,
    revisionNumber,
    requestedBy: req.user.email,
    deadline: req.body.deadline,
  });

  project.revisions.push(revision._id);
  project.revisionCount = revisionNumber;
  await project.save();

  notifyRevisionRequested(project.freelancer.toString(), revision._id, {
    title: revision.title,
    projectTitle: project.title,
  });

  return successResponse(res, 201, 'Revision requested', { revision });
});
