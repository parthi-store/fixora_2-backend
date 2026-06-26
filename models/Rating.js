const mongoose = require('mongoose');

const ratingSchema = new mongoose.Schema({
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  technicianId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  requestId: { type: mongoose.Schema.Types.ObjectId, ref: 'ServiceRequest', required: true, unique: true },
  rating: { type: Number, min: 1, max: 5, required: true },
  review: { type: String, trim: true }
}, { timestamps: true });

module.exports = mongoose.model('Rating', ratingSchema);
