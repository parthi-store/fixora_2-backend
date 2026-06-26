const Notification = require('../models/Notification');

/**
 * Create a notification and optionally emit via socket
 */
const createNotification = async (io, recipientId, title, message, type = 'info', relatedId = null) => {
  const notification = await Notification.create({ recipientId, title, message, type, relatedId });

  if (io) {
    io.to(`user_${recipientId}`).emit('new_notification', notification);
  }

  return notification;
};

module.exports = { createNotification };
