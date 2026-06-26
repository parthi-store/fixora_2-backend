const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  recipientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: {
    type: String,
    enum: ['task', 'status', 'salary', 'rating', 'alert', 'info'],
    default: 'info'
  },
  read: { type: Boolean, default: false },
  relatedId: { type: mongoose.Schema.Types.ObjectId } // optional ref to request/task
}, { timestamps: true });

module.exports = mongoose.model('Notification', notificationSchema);
