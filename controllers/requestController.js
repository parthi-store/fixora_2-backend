const ServiceRequest = require('../models/ServiceRequest');
const { createNotification } = require('../services/notificationService');

// Create request (Customer)
exports.createRequest = async (req, res) => {
  try {
    const { name, phone, location, issue, issueCategory, preferredTime } = req.body;
    const request = await ServiceRequest.create({
      customerId: req.user._id,
      name, phone, location, issue, issueCategory, preferredTime
    });

    // Notify all managers
    const User = require('../models/User');
    const managers = await User.find({ role: 'manager', status: 'active' });
    const io = req.app.get('io');
    for (const m of managers) {
      await createNotification(io, m._id, 'New Service Request', `${name} submitted a new request: ${issue}`, 'task', request._id);
    }

    res.status(201).json({ success: true, request });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get requests
exports.getRequests = async (req, res) => {
  try {
    const { status } = req.query;
    let filter = {};

    if (req.user.role === 'customer') filter.customerId = req.user._id;
    else if (req.user.role === 'technician') filter.assignedTechnician = req.user._id;
    if (status) filter.status = status;

    const requests = await ServiceRequest.find(filter)
      .populate('customerId', 'name phone email')
      .populate('assignedTechnician', 'name phone email')
      .populate('assignedManager', 'name')
      .sort('-createdAt');

    res.json({ success: true, count: requests.length, requests });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get single request
exports.getRequest = async (req, res) => {
  try {
    const request = await ServiceRequest.findById(req.params.id)
      .populate('customerId', 'name phone email')
      .populate('assignedTechnician', 'name phone email')
      .populate('assignedManager', 'name');

    if (!request) return res.status(404).json({ success: false, message: 'Request not found.' });
    res.json({ success: true, request });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update request status
exports.updateRequest = async (req, res) => {
  try {
    const request = await ServiceRequest.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
      .populate('customerId assignedTechnician', 'name phone email');

    if (!request) return res.status(404).json({ success: false, message: 'Request not found.' });

    const io = req.app.get('io');
    if (req.body.status) {
      const msgs = {
        Assigned: 'A technician has been assigned to your request.',
        OnTheWay: 'Your technician is on the way!',
        InProgress: 'Work has started on your request.',
        Completed: 'Your service request has been completed.'
      };
      if (msgs[req.body.status] && request.customerId) {
        await createNotification(io, request.customerId._id, `Request ${req.body.status}`, msgs[req.body.status], 'status', request._id);
      }
    }

    res.json({ success: true, request });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Cancel request (Customer)
exports.cancelRequest = async (req, res) => {
  try {
    const request = await ServiceRequest.findOne({ _id: req.params.id, customerId: req.user._id });
    if (!request) return res.status(404).json({ success: false, message: 'Request not found.' });
    if (!['Pending'].includes(request.status)) {
      return res.status(400).json({ success: false, message: 'Only pending requests can be cancelled.' });
    }
    request.status = 'Cancelled';
    await request.save();
    res.json({ success: true, request });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
