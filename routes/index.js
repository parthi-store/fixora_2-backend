const express = require('express');
const router = express.Router();

router.use('/auth', require('./auth'));
router.use('/users', require('./users'));
router.use('/requests', require('./requests'));
router.use('/tasks', require('./tasks'));
router.use('/location', require('./location'));
router.use('/ratings', require('./ratings'));
router.use('/salaries', require('./salaries'));
router.use('/chat', require('./chat'));
router.use('/notifications', require('./notifications'));
router.use('/admin', require('./admin'));

module.exports = router;
