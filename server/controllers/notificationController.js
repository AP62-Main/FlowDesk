const Notification = require('../models/Notification');
const asyncHandler = require('../utils/asyncHandler');
const { successResponse, errorResponse, paginationMeta } = require('../utils/apiResponse');
const { parsePagination } = require('../utils/queryHelper');

exports.getNotifications = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const filter = { user: req.user._id };
  if (req.query.unread === 'true') filter.isRead = false;

  const [notifications, total, unreadCount] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Notification.countDocuments(filter),
    Notification.countDocuments({ user: req.user._id, isRead: false }),
  ]);

  return successResponse(
    res,
    200,
    'Notifications fetched',
    { notifications, unreadCount },
    paginationMeta(total, page, limit)
  );
});

exports.markRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { isRead: true },
    { new: true }
  );
  if (!notification) return errorResponse(res, 404, 'Notification not found');
  return successResponse(res, 200, 'Marked as read', { notification });
});

exports.markAllRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ user: req.user._id, isRead: false }, { isRead: true });
  return successResponse(res, 200, 'All notifications marked read');
});

exports.deleteNotification = asyncHandler(async (req, res) => {
  const notification = await Notification.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!notification) return errorResponse(res, 404, 'Notification not found');
  return successResponse(res, 200, 'Notification deleted');
});
