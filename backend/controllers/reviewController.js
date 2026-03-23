/**
 * Review Controller
 */

const Review = require('../models/Review');
const Booking = require('../models/Booking');
const Driver = require('../models/Driver');

// ─── POST /api/reviews ────────────────────────────────────────────────────────
exports.createReview = async (req, res) => {
  try {
    const { bookingId, rating, comment, punctuality, professionalism, drivingSkill } = req.body;

    const booking = await Booking.findById(bookingId);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    if (booking.customer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    if (booking.status !== 'completed') {
      return res.status(400).json({ success: false, message: 'Can only review completed bookings' });
    }
    if (booking.isReviewed) {
      return res.status(400).json({ success: false, message: 'Already reviewed this booking' });
    }

    const review = await Review.create({
      booking: bookingId,
      customer: req.user._id,
      driver: booking.driver,
      rating,
      comment,
      punctuality,
      professionalism,
      drivingSkill,
    });

    // Update booking
    booking.isReviewed = true;
    booking.review = review._id;
    await booking.save();

    // Update driver rating
    const driver = await Driver.findById(booking.driver);
    await driver.addRating(rating);

    res.status(201).json({ success: true, message: 'Review submitted', review });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: 'Already reviewed this booking' });
    }
    res.status(500).json({ success: false, message: 'Failed to submit review', error: error.message });
  }
};

// ─── GET /api/reviews/driver/:driverId ───────────────────────────────────────
exports.getDriverReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ driver: req.params.driverId })
      .populate('customer', 'name avatar')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: reviews.length, reviews });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch reviews' });
  }
};
