const router = require('express').Router();
const { assignTask, updateTaskStatus, getTasks } = require('../controllers/taskController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.post('/assign', authorize('admin', 'manager'), assignTask);
router.get('/', getTasks);
router.put('/:id/status', authorize('technician'), updateTaskStatus);

module.exports = router;
