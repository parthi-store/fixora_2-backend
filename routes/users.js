const router = require('express').Router();
const { addManager, addTechnician, getAllUsers, getTechnicians, updateUserStatus } = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.post('/add-manager', authorize('admin'), addManager);
router.post('/add-technician', authorize('admin', 'manager'), addTechnician);
router.get('/', authorize('admin'), getAllUsers);
router.get('/technicians', authorize('admin', 'manager'), getTechnicians);
router.patch('/:id/status', authorize('admin'), updateUserStatus);

module.exports = router;
