const User = require('../models/User');
const ServiceRequest = require('../models/ServiceRequest');
const Task = require('../models/Task');
const Salary = require('../models/Salary');
const Rating = require('../models/Rating');

/**
 * Rule-based AI assistant that queries the database
 */
const queryDatabase = async (question) => {
  const q = question.toLowerCase();

  // Pending salaries
  if (q.includes('pending') && q.includes('salary')) {
    const unpaid = await Salary.find({ paymentStatus: 'Unpaid' }).populate('employeeId', 'name role email');
    const total = unpaid.reduce((sum, s) => sum + s.totalSalary, 0);
    return {
      answer: `There are ${unpaid.length} unpaid salary records totaling ₹${total.toLocaleString()}.`,
      data: unpaid
    };
  }

  // Best technician
  if (q.includes('best technician') || q.includes('top technician')) {
    const ratings = await Rating.aggregate([
      { $group: { _id: '$technicianId', avgRating: { $avg: '$rating' }, count: { $sum: 1 } } },
      { $sort: { avgRating: -1 } },
      { $limit: 5 }
    ]);
    const populated = await User.populate(ratings, { path: '_id', select: 'name email' });
    const list = populated.map(r => `${r._id.name} - ${r.avgRating.toFixed(1)}★ (${r.count} reviews)`).join('\n');
    return { answer: `Top technicians by rating:\n${list}`, data: populated };
  }

  // Active jobs
  if (q.includes('active job') || q.includes('jobs today')) {
    const active = await ServiceRequest.find({
      status: { $in: ['Assigned', 'Accepted', 'OnTheWay', 'InProgress'] }
    }).populate('customerId assignedTechnician', 'name');
    return { answer: `There are ${active.length} active jobs right now.`, data: active };
  }

  // Pending requests
  if (q.includes('pending request')) {
    const pending = await ServiceRequest.find({ status: 'Pending' }).populate('customerId', 'name');
    return { answer: `There are ${pending.length} pending service requests awaiting assignment.`, data: pending };
  }

  // Completed jobs
  if (q.includes('completed job') || q.includes('completed task')) {
    const count = await ServiceRequest.countDocuments({ status: 'Completed' });
    return { answer: `A total of ${count} jobs have been completed to date.`, data: { count } };
  }

  // Low rated technicians
  if (q.includes('low rating') || q.includes('poor rating')) {
    const ratings = await Rating.aggregate([
      { $group: { _id: '$technicianId', avgRating: { $avg: '$rating' }, count: { $sum: 1 } } },
      { $match: { avgRating: { $lt: 3 } } },
      { $sort: { avgRating: 1 } }
    ]);
    const populated = await User.populate(ratings, { path: '_id', select: 'name email' });
    const list = populated.map(r => `${r._id.name} - ${r.avgRating.toFixed(1)}★`).join('\n');
    return {
      answer: populated.length
        ? `Technicians with ratings below 3★:\n${list}`
        : 'No technicians have low ratings — great news!',
      data: populated
    };
  }

  // Total counts overview
  if (q.includes('overview') || q.includes('summary') || q.includes('total user')) {
    const [admins, managers, technicians, customers, requests, completed] = await Promise.all([
      User.countDocuments({ role: 'admin' }),
      User.countDocuments({ role: 'manager' }),
      User.countDocuments({ role: 'technician' }),
      User.countDocuments({ role: 'customer' }),
      ServiceRequest.countDocuments(),
      ServiceRequest.countDocuments({ status: 'Completed' })
    ]);
    return {
      answer: `Platform Overview:\n• Admins: ${admins}\n• Managers: ${managers}\n• Technicians: ${technicians}\n• Customers: ${customers}\n• Total Requests: ${requests}\n• Completed: ${completed}`,
      data: { admins, managers, technicians, customers, requests, completed }
    };
  }

  // Manager performance
  if (q.includes('manager performance') || q.includes('manager')) {
    const managers = await User.find({ role: 'manager' }).select('name email');
    const results = await Promise.all(managers.map(async (m) => {
      const assigned = await Task.countDocuments({ managerId: m._id });
      const completed = await Task.countDocuments({ managerId: m._id, status: 'Completed' });
      return `${m.name}: ${assigned} assigned, ${completed} completed`;
    }));
    return { answer: `Manager Performance:\n${results.join('\n')}`, data: results };
  }

  return {
    answer: `I can help you with: pending salaries, best technicians, active jobs, pending requests, completed jobs, low-rated technicians, platform overview, or manager performance. What would you like to know?`,
    data: null
  };
};

/**
 * Try OpenAI first, fall back to rule-based
 */
const getAIResponse = async (question, chatHistory = []) => {
  if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'sk-your-openai-api-key') {
    try {
      const { default: OpenAI } = await import('openai');
      const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

      // Get database context
      const dbResult = await queryDatabase(question);

      const messages = [
        {
          role: 'system',
          content: `You are Fixora AI, an intelligent assistant for a field service management platform. 
          You have access to real-time database data. Be concise, helpful, and professional.
          Current database context: ${JSON.stringify(dbResult.data)}`
        },
        ...chatHistory.slice(-6).map(h => ({ role: h.role, content: h.content })),
        { role: 'user', content: question }
      ];

      const response = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages,
        max_tokens: 500
      });

      return { answer: response.choices[0].message.content, source: 'openai' };
    } catch (err) {
      console.log('OpenAI unavailable, using rule-based fallback:', err.message);
    }
  }

  const result = await queryDatabase(question);
  return { ...result, source: 'rule-based' };
};

module.exports = { getAIResponse };
