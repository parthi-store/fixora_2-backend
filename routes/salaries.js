const router = require('express').Router();
const { createSalary, getSalaries, updateSalary, getMyPayslip } = require('../controllers/salaryController');
const { protect, authorize } = require('../middleware/auth');
router.use(protect);
router.post('/', authorize('admin'), createSalary);
router.get('/', authorize('admin'), getSalaries);
router.get('/me', authorize('manager','technician'), getMyPayslip);
router.put('/:id', authorize('admin'), updateSalary);
module.exports = router;
