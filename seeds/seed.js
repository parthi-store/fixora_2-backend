require("dotenv").config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Salary = require('../models/Salary');

const connectDB = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('MongoDB connected for seeding');
};

const STANDARD_PASSWORD = 'Password@123';

const seedData = async () => {
  const args = process.argv.slice(2);

  if (args.includes('--clear')) {
    await User.deleteMany({});
    await Salary.deleteMany({});
    console.log('✅ Cleared existing data');
  }

  // Hash password once
  const salt = await bcrypt.genSalt(12);
  const hashedPassword = await bcrypt.hash(STANDARD_PASSWORD, salt);

  const users = [
    // Admin
    { name: 'Super Admin', email: 'admin@fixora.com', password: hashedPassword, role: 'admin', phone: '9000000001', status: 'active' },

    // Managers
    { name: 'Raj Sharma', email: 'manager1@fixora.com', password: hashedPassword, role: 'manager', phone: '9000000002', status: 'active' },
    { name: 'Priya Menon', email: 'manager2@fixora.com', password: hashedPassword, role: 'manager', phone: '9000000003', status: 'active' },
    { name: 'Arun Kumar', email: 'manager3@fixora.com', password: hashedPassword, role: 'manager', phone: '9000000004', status: 'active' },

    // Technicians
    { name: 'Suresh Plumber', email: 'tech1@fixora.com', password: hashedPassword, role: 'technician', phone: '9000000011', status: 'active' },
    { name: 'Ravi Electrician', email: 'tech2@fixora.com', password: hashedPassword, role: 'technician', phone: '9000000012', status: 'active' },
    { name: 'Dinesh HVAC', email: 'tech3@fixora.com', password: hashedPassword, role: 'technician', phone: '9000000013', status: 'active' },
    { name: 'Kiran Carpenter', email: 'tech4@fixora.com', password: hashedPassword, role: 'technician', phone: '9000000014', status: 'active' },
    { name: 'Mohan Painter', email: 'tech5@fixora.com', password: hashedPassword, role: 'technician', phone: '9000000015', status: 'active' },
    { name: 'Anbu Appliance', email: 'tech6@fixora.com', password: hashedPassword, role: 'technician', phone: '9000000016', status: 'active' },
    { name: 'Selvam Cleaner', email: 'tech7@fixora.com', password: hashedPassword, role: 'technician', phone: '9000000017', status: 'active' },
    { name: 'Manoj Multi', email: 'tech8@fixora.com', password: hashedPassword, role: 'technician', phone: '9000000018', status: 'active' },
    { name: 'Vijay AC Tech', email: 'tech9@fixora.com', password: hashedPassword, role: 'technician', phone: '9000000019', status: 'active' },
    { name: 'Kumar General', email: 'tech10@fixora.com', password: hashedPassword, role: 'technician', phone: '9000000020', status: 'active' },

    // Customers (20)
    ...Array.from({ length: 20 }, (_, i) => ({
      name: `Customer ${i + 1}`,
      email: `customer${i + 1}@fixora.com`,
      password: hashedPassword,
      role: 'customer',
      phone: `90000${String(i + 21).padStart(5, '0')}`,
      status: 'active'
    }))
  ];

  const insertedUsers = await User.insertMany(users);
  console.log(`✅ Inserted ${insertedUsers.length} users`);

  // Create salary records for managers and technicians
  const employees = insertedUsers.filter(u => ['manager', 'technician'].includes(u.role));
  const salaries = employees.map(e => ({
    employeeId: e._id,
    employeeRole: e.role,
    baseSalary: e.role === 'manager' ? 50000 : 25000,
    completedTasks: 0,
    payPerTask: e.role === 'manager' ? 500 : 300,
    bonus: 0,
    penalty: 0,
    totalSalary: e.role === 'manager' ? 50000 : 25000,
    scheduleType: 'Monthly',
    paymentStatus: 'Unpaid',
    period: new Date().toISOString().slice(0, 7)
  }));

  await Salary.insertMany(salaries);
  console.log(`✅ Inserted ${salaries.length} salary records`);

  console.log('\n🎉 Seeding complete!');
  console.log('─'.repeat(50));
  console.log('LOGIN CREDENTIALS (all use Password@123)');
  console.log('─'.repeat(50));
  console.log('Admin:     admin@fixora.com');
  console.log('Manager:   manager1@fixora.com');
  console.log('Technician: tech1@fixora.com');
  console.log('Customer:  customer1@fixora.com');
  console.log('─'.repeat(50));
};

const run = async () => {
  try {
    await connectDB();
    await seedData();
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
};

run();
