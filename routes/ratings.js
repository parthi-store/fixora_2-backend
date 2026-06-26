const router = require('express').Router();
const { createRating, getRatings, getTopTechnicians } = require('../controllers/ratingController');
const { protect, authorize } = require('../middleware/auth');
router.use(protect);
router.post('/', authorize('customer'), createRating);
router.get('/', getRatings);
router.get('/top-technicians', getTopTechnicians);
module.exports = router;
