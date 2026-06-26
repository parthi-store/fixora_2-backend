const User = require('../models/User');

// Add manager (Admin only)
exports.addManager = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required.' });
    }
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ success: false, message: 'Email already exists.' });

    const manager = await User.create({ name, email, password, phone, role: 'manager', createdBy: req.user._id });
    res.status(201).json({ success: true, user: manager });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Add technician (Manager or Admin)
exports.addTechnician = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required.' });
    }
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ success: false, message: 'Email already exists.' });

    const tech = await User.create({ name, email, password, phone, role: 'technician', createdBy: req.user._id });
    res.status(201).json({ success: true, user: tech });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get all users (Admin only)
exports.getAllUsers = async (req, res) => {
  try {
    const { role, status } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (status) filter.status = status;

    const users = await User.find(filter).populate('createdBy', 'name role').sort('-createdAt');
    res.json({ success: true, count: users.length, users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get technicians (Manager or Admin)
exports.getTechnicians = async (req, res) => {
  try {
    const technicians = await User.find({ role: 'technician', status: 'active' }).sort('name');
    res.json({ success: true, technicians });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update user status (Admin)
exports.updateUserStatus = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
