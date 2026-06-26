const router = require('express').Router();
const { updateLocation, getLocation } = require('../controllers/locationController');
const { protect, authorize } = require('../middleware/auth');
router.use(protect);
router.put('/update', authorize('technician'), updateLocation);
router.get('/:technicianId', getLocation);
module.exports = router;
