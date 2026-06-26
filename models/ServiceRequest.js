const mongoose = require('mongoose');

const serviceRequestSchema = new mongoose.Schema({
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: { type: String, required: true, trim: true },
  phone: { type: String, required: true },
  location: {
    address: { type: String, required: true },
    latitude: { type: Number },
    longitude: { type: Number }
  },
  issue: { type: String, required: true },
  issueCategory: {
    type: String,
    enum: ['plumbing', 'electrical', 'hvac', 'appliance', 'carpentry', 'painting', 'cleaning', 'other'],
    default: 'other'
  },
  preferredTime: { type: Date },
  status: {
    type: String,
    enum: ['Pending', 'Assigned', 'Accepted', 'OnTheWay', 'InProgress', 'Completed', 'Cancelled'],
    default: 'Pending'
  },
  assignedTechnician: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  assignedManager: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  notes: { type: String },
  completedAt: { type: Date }
}, { timestamps: true });

module.exports = mongoose.model('ServiceRequest', serviceRequestSchema);
