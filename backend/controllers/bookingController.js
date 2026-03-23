/**
 * Booking Controller
 * Handles booking creation, updates, and cancellations
 */

const Booking = require('../models/Booking');
const Driver = require('../models/Driver');

// ─── POST /api/bookings ───────────────────────────────────────────────────────
exports.createBooking = async (req, res) => {
  try {
    const {
      driverId, pickupLocation, dropLocation, bookingDate,
      startTime, duration, purpose, specialRequests
    } = req.body;

    // Get driver info
    const driver = await Driver.findById(driverId);
    if (!driver) {
      return res.status(404).json({ success: false, message: 'Driver not found' });
    }
    if (driver.approvalStatus !== 'approved') {
      return res.status(400).json({ success: false, message: 'Driver is not available' });
    }

    // Check for conflicting bookings
    const conflict = await Booking.findOne({
      driver: driverId,
      bookingDate,
      status: { $in: ['pending', 'accepted'] },
      startTime,
    });
    if (conflict) {
      return res.status(400).json({ success: false, message: 'Driver already has a booking at this time' });
    }

    const booking = await Booking.create({
      customer: req.user._id,
      driver: driverId,
      pickupLocation,
      dropLocation,
      bookingDate,
      startTime,
      duration: parseFloat(duration),
      hourlyRate: driver.hourlyRate,
      purpose,
      specialRequests,
    });

    const populatedBooking = await Booking.findById(booking._id)
      .populate('customer', 'name email phone')
      .populate({ path: 'driver', populate: { path: 'user', select: 'name email phone' } });

    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      booking: populatedBooking,
    });
  } catch (error) {
    console.error('Booking error:', error);
    res.status(500).json({ success: false, message: 'Failed to create booking', error: error.message });
  }
};

// ─── GET /api/bookings/my ─────────────────────────────────────────────────────
exports.getMyBookings = async (req, res) => {
  try {
    const { status } = req.query;
    const query = { customer: req.user._id };
    if (status) query.status = status;

    const bookings = await Booking.find(query)
      .populate({ path: 'driver', populate: { path: 'user', select: 'name email phone avatar' } })
      .sort({ createdAt: -1 });

    res.json({ success: true, count: bookings.length, bookings });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch bookings' });
  }
};

// ─── GET /api/bookings/:id ────────────────────────────────────────────────────
exports.getBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('customer', 'name email phone avatar')
      .populate({ path: 'driver', populate: { path: 'user', select: 'name email phone avatar' } })
      .populate('review');

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Ensure user owns this booking or is admin
    if (
      booking.customer._id.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    res.json({ success: true, booking });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch booking' });
  }
};

// ─── PUT /api/bookings/:id/cancel ─────────────────────────────────────────────
exports.cancelBooking = async (req, res) => {
  try {
    const { reason } = req.body;
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Only the customer who made the booking or admin can cancel
    if (
      booking.customer.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    if (!['pending', 'accepted'].includes(booking.status)) {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel a booking that is already completed or cancelled',
      });
    }

    booking.status = 'cancelled';
    booking.cancelledAt = new Date();
    booking.cancellationReason = reason || 'Cancelled by customer';
    booking.cancelledBy = req.user.role === 'admin' ? 'admin' : 'customer';
    await booking.save();

    res.json({ success: true, message: 'Booking cancelled', booking });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to cancel booking' });
  }
};
