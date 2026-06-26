const router = require('express').Router();
const { sendMessage, getHistory, getConversations } = require('../controllers/chatController');
const { protect } = require('../middleware/auth');
router.use(protect);
router.post('/send', sendMessage);
router.get('/conversations', getConversations);
router.get('/history/:userId', getHistory);
module.exports = router;
