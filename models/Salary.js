const mongoose = require('mongoose');

const salarySchema = new mongoose.Schema({
  employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  employeeRole: { type: String, enum: ['manager', 'technician'], required: true },
  baseSalary: { type: Number, required: true, min: 0 },
  completedTasks: { type: Number, default: 0 },
  payPerTask: { type: Number, default: 0 },
  bonus: { type: Number, default: 0 },
  penalty: { type: Number, default: 0 },
  totalSalary: { type: Number, default: 0 },
  scheduleType: { type: String, enum: ['Monthly', 'Weekly'], default: 'Monthly' },
  paymentStatus: { type: String, enum: ['Paid', 'Unpaid'], default: 'Unpaid' },
  paymentDate: { type: Date },
  period: { type: String } // e.g., "2024-01" for monthly or "2024-W03" for weekly
}, { timestamps: true });

// Auto-calculate totalSalary
salarySchema.pre('save', function (next) {
  this.totalSalary = this.baseSalary + (this.completedTasks * this.payPerTask) + this.bonus - this.penalty;
  next();
});

module.exports = mongoose.model('Salary', salarySchema);
