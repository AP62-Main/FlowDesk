const Notification = require('../models/Notification');
const { notifyUser } = require('../services/socketService');

const createNotification = async (userId, { type, title, message, link = null, metadata = null }) => {
  const notification = await Notification.create({
    user: userId,
    type,
    title,
    message,
    link,
    metadata,
  });

  notifyUser(userId, 'notification:new', notification);
  return notification;
};

module.exports = createNotification;
