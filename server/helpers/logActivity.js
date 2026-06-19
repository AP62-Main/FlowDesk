const Activity = require('../models/Activity');

const logActivity = async (userId, action, entity, entityId, description, metadata = null) => {
  try {
    await Activity.create({ user: userId, action, entity, entityId, description, metadata });
  } catch (err) {
    console.error('Activity log failed:', err.message);
  }
};

module.exports = logActivity;
