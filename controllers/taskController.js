const Task = require('../models/Task');
const ServiceRequest = require('../models/ServiceRequest');
const Salary = require('../models/Salary');
const { createNotification } = require('../services/notificationService');

// Assign task (Manager)
exports.assignTask = async (req, res) => {
  try {
    const { requestId, technicianId, priority, deadline } = req.body;

    const request = await ServiceRequest.findById(requestId);
    if (!request) return res.status(404).json({ success: false, message: 'Request not found.' });

    const task = await Task.create({
      requestId, assignedTechnician: technicianId,
      managerId: req.user._id, priority, deadline
    });

    // Update request
    request.status = 'Assigned';
    request.assignedTechnician = technicianId;
    request.assignedManager = req.user._id;
    await request.save();

    const io = req.app.get('io');
    await createNotification(io, technicianId, 'New Task Assigned',
      `Priority: ${priority}. Deadline: ${deadline ? new Date(deadline).toLocaleDateString() : 'Open'}`, 'task', task._id);
    await createNotification(io, request.customerId, 'Technician Assigned',
      'A technician has been assigned to your service request.', 'status', request._id);

    const populated = await task.populate('requestId assignedTechnician managerId', 'name phone issue location');
    res.status(201).json({ success: true, task: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update task status (Technician)
exports.updateTaskStatus = async (req, res) => {
  try {
    const { status, rejectionReason } = req.body;
    const task = await Task.findOne({ _id: req.params.id, assignedTechnician: req.user._id });
    if (!task) return res.status(404).json({ success: false, message: 'Task not found.' });

    task.status = status;
    if (rejectionReason) task.rejectionReason = rejectionReason;
    if (status === 'Completed') task.completedAt = new Date();
    await task.save();

    // Sync request status
    const statusMap = {
      Accepted: 'Accepted', OnTheWay: 'OnTheWay',
      InProgress: 'InProgress', Completed: 'Completed', Rejected: 'Pending'
    };
    if (statusMap[status]) {
      await ServiceRequest.findByIdAndUpdate(task.requestId, { status: statusMap[status] });
    }

    const io = req.app.get('io');
    if (status === 'Completed') {
      // Update salary
      await Salary.findOneAndUpdate(
        { employeeId: req.user._id },
        { $inc: { completedTasks: 1 } },
        { new: true }
      );
      await createNotification(io, task.managerId, 'Task Completed',
        `Technician completed a task.`, 'task', task._id);
    }
    if (status === 'Rejected') {
      await createNotification(io, task.managerId, 'Task Rejected',
        `Technician rejected a task. Reason: ${rejectionReason}`, 'alert', task._id);
    }

    res.json({ success: true, task });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get tasks
exports.getTasks = async (req, res) => {
  try {
    const { status } = req.query;
    let filter = {};
    if (req.user.role === 'technician') filter.assignedTechnician = req.user._id;
    else if (req.user.role === 'manager') filter.managerId = req.user._id;
    if (status) filter.status = status;

    const tasks = await Task.find(filter)
      .populate('requestId', 'name phone location issue preferredTime')
      .populate('assignedTechnician', 'name phone email')
      .populate('managerId', 'name')
      .sort('-createdAt');

    res.json({ success: true, count: tasks.length, tasks });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
