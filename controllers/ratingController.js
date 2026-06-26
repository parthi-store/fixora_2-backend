const Rating = require('../models/Rating');
const ServiceRequest = require('../models/ServiceRequest');
const { createNotification } = require('../services/notificationService');

exports.createRating = async (req, res) => {
  try {
    const { requestId, technicianId, rating, review } = req.body;

    const request = await ServiceRequest.findOne({ _id: requestId, customerId: req.user._id, status: 'Completed' });
    if (!request) return res.status(404).json({ success: false, message: 'Completed request not found.' });

    const exists = await Rating.findOne({ requestId });
    if (exists) return res.status(400).json({ success: false, message: 'Already rated this request.' });

    const newRating = await Rating.create({ customerId: req.user._id, technicianId, requestId, rating, review });

    const io = req.app.get('io');
    await createNotification(io, technicianId, 'New Rating Received', `You received a ${rating}★ rating.`, 'rating', newRating._id);
    if (request.assignedManager) {
      await createNotification(io, request.assignedManager, 'Rating Submitted', `Customer rated the completed job: ${rating}★`, 'rating');
    }

    res.status(201).json({ success: true, rating: newRating });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getRatings = async (req, res) => {
  try {
    const { technicianId } = req.query;
    const filter = {};
    if (technicianId) filter.technicianId = technicianId;
    if (req.user.role === 'technician') filter.technicianId = req.user._id;

    const ratings = await Rating.find(filter)
      .populate('customerId', 'name')
      .populate('technicianId', 'name')
      .sort('-createdAt');

    // Aggregate stats
    const stats = await Rating.aggregate([
      ...(technicianId || req.user.role === 'technician'
        ? [{ $match: { technicianId: require('mongoose').Types.ObjectId.createFromHexString(technicianId || req.user._id.toString()) } }]
        : []),
      { $group: { _id: null, avgRating: { $avg: '$rating' }, count: { $sum: 1 } } }
    ]);

    res.json({ success: true, ratings, stats: stats[0] || { avgRating: 0, count: 0 } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getTopTechnicians = async (req, res) => {
  try {
    const top = await Rating.aggregate([
      { $group: { _id: '$technicianId', avgRating: { $avg: '$rating' }, count: { $sum: 1 } } },
      { $sort: { avgRating: -1, count: -1 } },
      { $limit: 10 }
    ]);
    const User = require('../models/User');
    const populated = await User.populate(top, { path: '_id', select: 'name email phone' });
    res.json({ success: true, topTechnicians: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
