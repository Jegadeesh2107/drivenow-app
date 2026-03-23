// routes/reviews.js
const express = require('express');
const router = express.Router();
const { createReview, getDriverReviews } = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, authorize('customer'), createReview);
router.get('/driver/:driverId', getDriverReviews);

module.exports = router;
