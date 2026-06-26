const Salary = require('../models/Salary');
const { createNotification } = require('../services/notificationService');

exports.createSalary = async (req, res) => {
  try {
    const salary = await Salary.create(req.body);
    res.status(201).json({ success: true, salary });
  } catch (error) {
    if (error.code === 11000) return res.status(400).json({ success: false, message: 'Salary record already exists for this employee.' });
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getSalaries = async (req, res) => {
  try {
    const salaries = await Salary.find()
      .populate('employeeId', 'name role email phone')
      .sort('-createdAt');

    const summary = {
      total: salaries.reduce((s, r) => s + r.totalSalary, 0),
      paid: salaries.filter(s => s.paymentStatus === 'Paid').reduce((s, r) => s + r.totalSalary, 0),
      unpaid: salaries.filter(s => s.paymentStatus === 'Unpaid').reduce((s, r) => s + r.totalSalary, 0),
    };

    res.json({ success: true, salaries, summary });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateSalary = async (req, res) => {
  try {
    const salary = await Salary.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
      .populate('employeeId', 'name role email');

    if (!salary) return res.status(404).json({ success: false, message: 'Salary record not found.' });

    const io = req.app.get('io');
    if (req.body.paymentStatus === 'Paid') {
      await createNotification(io, salary.employeeId._id, 'Salary Paid',
        `Your salary of ₹${salary.totalSalary.toLocaleString()} has been processed.`, 'salary');
    }

    res.json({ success: true, salary });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getMyPayslip = async (req, res) => {
  try {
    const salary = await Salary.findOne({ employeeId: req.user._id }).populate('employeeId', 'name role');
    if (!salary) return res.status(404).json({ success: false, message: 'No salary record found.' });
    res.json({ success: true, salary });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
