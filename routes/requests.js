const router = require('express').Router();
const { createRequest, getRequests, getRequest, updateRequest, cancelRequest } = require('../controllers/requestController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.post('/', authorize('customer'), createRequest);
router.get('/', getRequests);
router.get('/:id', getRequest);
router.put('/:id', authorize('admin', 'manager'), updateRequest);
router.patch('/:id/cancel', authorize('customer'), cancelRequest);

module.exports = router;
