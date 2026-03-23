const express = require('express');
const router = express.Router();
const {
  getAllDrivers, getDriver, getMyProfile, updateMyProfile,
  addAvailability, removeAvailability, getMyBookings,
  respondToBooking, completeBooking
} = require('../controllers/driverController');
const { protect, authorize } = require('../middleware/auth');

// Public routes
router.get('/', getAllDrivers);
router.get('/:id', getDriver);

// Driver-only routes
router.get('/me/profile', protect, authorize('driver'), getMyProfile);
router.put('/me/profile', protect, authorize('driver'), updateMyProfile);
router.post('/me/availability', protect, authorize('driver'), addAvailability);
router.delete('/me/availability/:slotId', protect, authorize('driver'), removeAvailability);
router.get('/me/bookings', protect, authorize('driver'), getMyBookings);
router.put('/me/bookings/:id/respond', protect, authorize('driver'), respondToBooking);
router.put('/me/bookings/:id/complete', protect, authorize('driver'), completeBooking);

module.exports = router;
