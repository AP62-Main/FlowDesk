const File = require('../models/File');
const Project = require('../models/Project');
const Client = require('../models/Client');
const asyncHandler = require('../utils/asyncHandler');
const { successResponse, errorResponse, paginationMeta } = require('../utils/apiResponse');
const { parsePagination } = require('../utils/queryHelper');
const { sendFileDeliveredEmail } = require('../services/emailService');
const { notifyFileDelivered } = require('../services/socketService');
const createNotification = require('../helpers/createNotification');
const logActivity = require('../helpers/logActivity');

const inferFileType = (mimeType) => {
  if (mimeType.startsWith('video/')) return 'video';
  if (mimeType.startsWith('image/')) return 'image';
  if (mimeType.includes('pdf') || mimeType.includes('document') || mimeType.includes('text')) return 'document';
  return 'other';
};

exports.getFiles = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const filter = { freelancer: req.user._id };
  if (req.query.project) filter.project = req.query.project;
  if (req.query.client) filter.client = req.query.client;

  const [files, total] = await Promise.all([
    File.find(filter).populate('project', 'title').sort({ createdAt: -1 }).skip(skip).limit(limit),
    File.countDocuments(filter),
  ]);

  return successResponse(res, 200, 'Files fetched', { files }, paginationMeta(total, page, limit));
});

exports.getFile = asyncHandler(async (req, res) => {
  const file = await File.findOne({ _id: req.params.id, freelancer: req.user._id })
    .populate('project', 'title')
    .populate('client', 'name email');

  if (!file) return errorResponse(res, 404, 'File not found');
  return successResponse(res, 200, 'File fetched', { file });
});

exports.uploadFile = asyncHandler(async (req, res) => {
  if (!req.file) return errorResponse(res, 400, 'No file uploaded');

  const project = await Project.findOne({ _id: req.body.projectId || req.params.projectId, freelancer: req.user._id });
  if (!project) return errorResponse(res, 404, 'Project not found');

  const file = await File.create({
    name: req.file.originalname,
    originalName: req.file.originalname,
    mimeType: req.file.mimetype,
    size: req.file.size || 0,
    url: req.file.path,
    publicId: req.file.filename,
    project: project._id,
    client: project.client,
    freelancer: req.user._id,
    type: req.body.type || inferFileType(req.file.mimetype),
    versions: [{
      version: 1,
      url: req.file.path,
      publicId: req.file.filename,
      size: req.file.size || 0,
    }],
  });

  project.files.push(file._id);
  await project.save();

  await logActivity(req.user._id, 'uploaded', 'file', file._id, `Uploaded ${file.name}`);
  return successResponse(res, 201, 'File uploaded', { file });
});

exports.uploadVersion = asyncHandler(async (req, res) => {
  if (!req.file) return errorResponse(res, 400, 'No file uploaded');

  const file = await File.findOne({ _id: req.params.id, freelancer: req.user._id });
  if (!file) return errorResponse(res, 404, 'File not found');

  const newVersion = file.version + 1;
  file.versions.push({
    version: newVersion,
    url: req.file.path,
    publicId: req.file.filename,
    size: req.file.size || 0,
  });
  file.version = newVersion;
  file.url = req.file.path;
  file.publicId = req.file.filename;
  file.size = req.file.size || 0;
  await file.save();

  return successResponse(res, 200, 'Version uploaded', { file });
});

exports.deliverFile = asyncHandler(async (req, res) => {
  const file = await File.findOne({ _id: req.params.id, freelancer: req.user._id })
    .populate('client', 'name email')
    .populate('project', 'title');

  if (!file) return errorResponse(res, 404, 'File not found');

  file.isDelivered = true;
  file.deliveredAt = new Date();
  await file.save();

  if (file.client?.email) {
    try {
      await sendFileDeliveredEmail({
        clientEmail: file.client.email,
        clientName: file.client.name,
        freelancerName: req.user.name,
        projectTitle: file.project?.title,
        fileName: file.name,
        projectId: file.project?._id,
      });
    } catch (_) {}
  }

  notifyFileDelivered(req.user._id, file._id, {
    name: file.name,
    projectTitle: file.project?.title,
  });

  return successResponse(res, 200, 'File delivered', { file });
});

exports.logDownload = asyncHandler(async (req, res) => {
  const filter = req.user.role === 'client'
    ? { _id: req.params.id }
    : { _id: req.params.id, freelancer: req.user._id };

  const file = await File.findOne(filter);
  if (!file) return errorResponse(res, 404, 'File not found');

  file.downloadLogs.push({
    downloadedBy: req.user._id,
    downloadedAt: new Date(),
    ip: req.ip,
  });
  await file.save();

  return successResponse(res, 200, 'Download logged', { file });
});

exports.addComment = asyncHandler(async (req, res) => {
  const file = await File.findOne({ _id: req.params.id });
  if (!file) return errorResponse(res, 404, 'File not found');

  file.comments.push({ user: req.user._id, text: req.body.text });
  await file.save();

  return successResponse(res, 201, 'Comment added', { file });
});

exports.deleteFile = asyncHandler(async (req, res) => {
  const file = await File.findOneAndDelete({ _id: req.params.id, freelancer: req.user._id });
  if (!file) return errorResponse(res, 404, 'File not found');
  return successResponse(res, 200, 'File deleted');
});

exports.getClientFiles = asyncHandler(async (req, res) => {
  const clients = await Client.find({ email: req.user.email });
  const clientIds = clients.map((c) => c._id);

  const files = await File.find({
    client: { $in: clientIds },
    isDelivered: true,
  }).populate('project', 'title').sort({ deliveredAt: -1 });

  return successResponse(res, 200, 'Files fetched', { files });
});
