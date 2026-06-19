/**
 * socketService.js
 * Socket.IO event emission helpers.
 * Uses the global io instance from config/socket.js.
 */

const { getIO } = require('../config/socket');

/**
 * Emit an event to a specific user's private room
 * @param {string} userId - Target user's MongoDB ID
 * @param {string} event - Socket event name
 * @param {*} data - Data to emit
 */
const notifyUser = (userId, event, data) => {
  try {
    const io = getIO();
    io.to(`user:${userId.toString()}`).emit(event, data);
  } catch (err) {
    console.error(`❌ Socket emit failed for user ${userId}:`, err.message);
  }
};

/**
 * Emit a deadline alert to a freelancer
 * @param {string} freelancerId
 * @param {string} projectId
 * @param {object} projectData - { title, deadline }
 */
const broadcastDeadlineAlert = (freelancerId, projectId, projectData = {}) => {
  notifyUser(freelancerId, 'notification:deadline', {
    type: 'deadline',
    projectId,
    title: 'Project Deadline Approaching',
    message: `Project "${projectData.title || 'Untitled'}" is due on ${projectData.deadline ? new Date(projectData.deadline).toLocaleDateString() : 'soon'}`,
    timestamp: new Date(),
  });
};

/**
 * Notify freelancer that an invoice has been paid
 * @param {string} freelancerId
 * @param {string} invoiceId
 * @param {object} invoiceData - { invoiceNumber, amount, currency }
 */
const notifyInvoicePaid = (freelancerId, invoiceId, invoiceData = {}) => {
  notifyUser(freelancerId, 'notification:invoice_paid', {
    type: 'invoice_paid',
    invoiceId,
    title: 'Invoice Paid!',
    message: `Invoice ${invoiceData.invoiceNumber || ''} has been paid — ${invoiceData.currency || 'USD'} ${invoiceData.amount || ''}`,
    timestamp: new Date(),
  });
};

/**
 * Notify freelancer of a new revision request
 * @param {string} freelancerId
 * @param {string} revisionId
 * @param {object} revisionData - { title, projectTitle }
 */
const notifyRevisionRequested = (freelancerId, revisionId, revisionData = {}) => {
  notifyUser(freelancerId, 'notification:revision_requested', {
    type: 'revision_requested',
    revisionId,
    title: 'New Revision Requested',
    message: `A revision was requested for "${revisionData.projectTitle || 'your project'}": ${revisionData.title || ''}`,
    timestamp: new Date(),
  });
};

/**
 * Notify user of a new message
 * @param {string} userId
 * @param {object} messageData
 */
const notifyNewMessage = (userId, messageData = {}) => {
  notifyUser(userId, 'notification:new_message', {
    type: 'new_message',
    title: 'New Message',
    message: messageData.message || 'You have a new message',
    timestamp: new Date(),
    ...messageData,
  });
};

/**
 * Emit a file-delivered notification to a client or freelancer
 * @param {string} userId
 * @param {string} fileId
 * @param {object} fileData - { name, projectTitle }
 */
const notifyFileDelivered = (userId, fileId, fileData = {}) => {
  notifyUser(userId, 'notification:file_delivered', {
    type: 'file_delivered',
    fileId,
    title: 'File Delivered',
    message: `"${fileData.name || 'A file'}" has been delivered for "${fileData.projectTitle || 'your project'}"`,
    timestamp: new Date(),
  });
};

/**
 * Broadcast to all sockets in a project room
 * @param {string} projectId
 * @param {string} event
 * @param {*} data
 */
const broadcastToProject = (projectId, event, data) => {
  try {
    const io = getIO();
    io.to(`project:${projectId.toString()}`).emit(event, data);
  } catch (err) {
    console.error(`❌ Socket broadcast to project ${projectId} failed:`, err.message);
  }
};

module.exports = {
  notifyUser,
  broadcastDeadlineAlert,
  notifyInvoicePaid,
  notifyRevisionRequested,
  notifyNewMessage,
  notifyFileDelivered,
  broadcastToProject,
};
