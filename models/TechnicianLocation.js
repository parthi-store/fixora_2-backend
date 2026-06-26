const mongoose = require('mongoose');

const technicianLocationSchema = new mongoose.Schema({
  technicianId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  latitude: { type: Number, required: true },
  longitude: { type: Number, required: true },
  lastUpdated: { type: Date, default: Date.now }
});

module.exports = mongoose.model('TechnicianLocation', technicianLocationSchema);
