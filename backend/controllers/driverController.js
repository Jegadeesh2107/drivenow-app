/**
 * Driver Controller
 * Handles driver profiles, availability, and booking management
 */

const Driver = require('../models/Driver');
const Booking = require('../models/Booking');

// ─── GET /api/drivers ─────────────────────────────────────────────────────────
exports.getAllDrivers = async (req, res) => {
  try {
    const { vehicleType, city, minRating, maxRate, search, date } = req.query;

    const query = { approvalStatus: 'approved' };

    if (vehicleType) query.vehicleType = vehicleType;
    if (city) query.city = new RegExp(city, 'i');
    if (minRating) query.rating = { $gte: parseFloat(minRating) };
    if (maxRate) query.hourlyRate = { $lte: parseFloat(maxRate) };

    let drivers = await Driver.find(query)
      .populate('user', 'name email phone avatar')
      .sort({ rating: -1, completedTrips: -1 });

    // Filter by search (name)
    if (search) {
      drivers = drivers.filter((d) =>
        d.user?.name?.toLowerCase().includes(search.toLowerCase())
      );
    }

    // Filter by availability date
    if (date) {
      drivers = drivers.filter((d) =>
        d.availability.some((slot) => slot.date === date && !slot.isBooked)
      );
    }

    res.json({ success: true, count: drivers.length, drivers });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch drivers', error: error.message });
  }
};

// ─── GET /api/drivers/:id ─────────────────────────────────────────────────────
exports.getDriver = async (req, res) => {
  try {
    const driver = await Driver.findById(req.params.id)
      .populate('user', 'name email phone avatar createdAt');

    if (!driver) {
      return res.status(404).json({ success: false, message: 'Driver not found' });
    }

    res.json({ success: true, driver });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch driver' });
  }
};

// ─── GET /api/drivers/me ──────────────────────────────────────────────────────
exports.getMyProfile = async (req, res) => {
  try {
    const driver = await Driver.findOne({ user: req.user._id })
      .populate('user', 'name email phone avatar');

    if (!driver) {
      return res.status(404).json({ success: false, message: 'Driver profile not found' });
    }

    res.json({ success: true, driver });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch driver profile' });
  }
};

// ─── PUT /api/drivers/me ──────────────────────────────────────────────────────
exports.updateMyProfile = async (req, res) => {
  try {
    const { bio, vehicleType, hourlyRate, languages, city, state, isAvailableNow } = req.body;

    const driver = await Driver.findOne({ user: req.user._id });
    if (!driver) {
      return res.status(404).json({ success: false, message: 'Driver profile not found' });
    }

    if (bio !== undefined) driver.bio = bio;
    if (vehicleType) driver.vehicleType = vehicleType;
    if (hourlyRate !== undefined) driver.hourlyRate = hourlyRate;
    if (languages) driver.languages = languages;
    if (city !== undefined) driver.city = city;
    if (state !== undefined) driver.state = state;
    if (isAvailableNow !== undefined) driver.isAvailableNow = isAvailableNow;

    await driver.save();

    res.json({ success: true, message: 'Profile updated', driver });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update profile' });
  }
};

// ─── POST /api/drivers/availability ──────────────────────────────────────────
exports.addAvailability = async (req, res) => {
  try {
    const { date, startTime, endTime } = req.body;

    const driver = await Driver.findOne({ user: req.user._id });
    if (!driver) {
      return res.status(404).json({ success: false, message: 'Driver profile not found' });
    }

    // Check for duplicate slot
    const exists = driver.availability.some(
      (s) => s.date === date && s.startTime === startTime
    );
    if (exists) {
      return res.status(400).json({ success: false, message: 'Availability slot already exists' });
    }

    driver.availability.push({ date, startTime, endTime });
    await driver.save();

    res.json({ success: true, message: 'Availability added', availability: driver.availability });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to add availability' });
  }
};

// ─── DELETE /api/drivers/availability/:slotId ─────────────────────────────────
exports.removeAvailability = async (req, res) => {
  try {
    const driver = await Driver.findOne({ user: req.user._id });
    if (!driver) {
      return res.status(404).json({ success: false, message: 'Driver profile not found' });
    }

    driver.availability = driver.availability.filter(
      (s) => s._id.toString() !== req.params.slotId
    );
    await driver.save();

    res.json({ success: true, message: 'Availability removed', availability: driver.availability });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to remove availability' });
  }
};

// ─── GET /api/drivers/bookings ────────────────────────────────────────────────
exports.getMyBookings = async (req, res) => {
  try {
    const driver = await Driver.findOne({ user: req.user._id });
    if (!driver) {
      return res.status(404).json({ success: false, message: 'Driver not found' });
    }

    const bookings = await Booking.find({ driver: driver._id })
      .populate('customer', 'name email phone avatar')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: bookings.length, bookings });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch bookings' });
  }
};

// ─── PUT /api/drivers/bookings/:id/respond ────────────────────────────────────
exports.respondToBooking = async (req, res) => {
  try {
    const { action, note } = req.body; // action: 'accept' | 'reject'

    const driver = await Driver.findOne({ user: req.user._id });
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }
    if (booking.driver.toString() !== driver._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    if (booking.status !== 'pending') {
      return res.status(400).json({ success: false, message: 'Booking is not pending' });
    }

    if (action === 'accept') {
      booking.status = 'accepted';
      booking.acceptedAt = new Date();
      booking.driverNote = note || '';
    } else if (action === 'reject') {
      booking.status = 'rejected';
      booking.rejectedAt = new Date();
      booking.rejectionReason = note || 'Driver unavailable';
    } else {
      return res.status(400).json({ success: false, message: 'Invalid action' });
    }

    await booking.save();

    res.json({ success: true, message: `Booking ${action}ed`, booking });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to respond to booking' });
  }
};

// ─── PUT /api/drivers/bookings/:id/complete ───────────────────────────────────
exports.completeBooking = async (req, res) => {
  try {
    const driver = await Driver.findOne({ user: req.user._id });
    const booking = await Booking.findById(req.params.id);

    if (!booking || booking.driver.toString() !== driver._id.toString()) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    booking.status = 'completed';
    booking.completedAt = new Date();
    await booking.save();

    // Update driver stats
    driver.completedTrips += 1;
    driver.totalTrips += 1;
    await driver.save();

    res.json({ success: true, message: 'Booking marked as completed', booking });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to complete booking' });
  }
};
