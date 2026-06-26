const User = require('../models/User');
const ServiceRequest = require('../models/ServiceRequest');
const Task = require('../models/Task');
const Salary = require('../models/Salary');
const Rating = require('../models/Rating');
const ActivityLog = require('../models/ActivityLog');
const { getAIResponse } = require('../services/aiService');

exports.getAnalytics = async (req, res) => {
  try {
    const [
      totalUsers, totalManagers, totalTechnicians, totalCustomers,
      totalRequests, pendingRequests, activeRequests, completedRequests, cancelledRequests,
      salaryData, ratingData, monthlyRequests
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'manager' }),
      User.countDocuments({ role: 'technician' }),
      User.countDocuments({ role: 'customer' }),
      ServiceRequest.countDocuments(),
      ServiceRequest.countDocuments({ status: 'Pending' }),
      ServiceRequest.countDocuments({ status: { $in: ['Assigned', 'Accepted', 'OnTheWay', 'InProgress'] } }),
      ServiceRequest.countDocuments({ status: 'Completed' }),
      ServiceRequest.countDocuments({ status: 'Cancelled' }),
      Salary.aggregate([{ $group: { _id: '$paymentStatus', total: { $sum: '$totalSalary' } } }]),
      Rating.aggregate([{ $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } }]),
      ServiceRequest.aggregate([
        {
          $group: {
            _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
            count: { $sum: 1 },
            completed: { $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] } }
          }
        },
        { $sort: { '_id.year': -1, '_id.month': -1 } },
        { $limit: 12 }
      ])
    ]);

    const salaryMap = {};
    salaryData.forEach(s => { salaryMap[s._id] = s.total; });

    res.json({
      success: true,
      kpis: {
        totalUsers, totalManagers, totalTechnicians, totalCustomers,
        totalRequests, pendingRequests, activeRequests, completedRequests, cancelledRequests
      },
      salary: {
        totalPayroll: (salaryMap['Paid'] || 0) + (salaryMap['Unpaid'] || 0),
        paidPayroll: salaryMap['Paid'] || 0,
        unpaidPayroll: salaryMap['Unpaid'] || 0
      },
      ratings: ratingData[0] || { avg: 0, count: 0 },
      monthlyRequests: monthlyRequests.reverse()
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.aiChat = async (req, res) => {
  try {
    const { question, history } = req.body;
    if (!question) return res.status(400).json({ success: false, message: 'Question is required.' });

    const result = await getAIResponse(question, history);
    res.json({ success: true, ...result });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getActivityLogs = async (req, res) => {
  try {
    const logs = await ActivityLog.find()
      .populate('userId', 'name role email')
      .sort('-createdAt')
      .limit(100);
    res.json({ success: true, logs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
