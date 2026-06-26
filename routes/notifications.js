const router = require('express').Router();
const { getNotifications, markRead } = require('../controllers/notificationController');
const { protect } = require('../middleware/auth');
router.use(protect);
router.get('/', getNotifications);
router.put('/read/:id', markRead);
module.exports = router;
