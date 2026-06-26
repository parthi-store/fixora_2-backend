const router = require('express').Router();
const { getAnalytics, aiChat, getActivityLogs } = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');
router.use(protect, authorize('admin'));
router.get('/analytics', getAnalytics);
router.post('/ai-chat', aiChat);
router.get('/activity-logs', getActivityLogs);
module.exports = router;
