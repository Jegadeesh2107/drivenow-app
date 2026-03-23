/**
 * Admin Controller
 * Dashboard stats, user management, driver approval
 */

const User = require('../models/User');
const Driver = require('../models/Driver');
const Booking = require('../models/Booking');
const Review = require('../models/Review');

// ─── GET /api/admin/stats ─────────────────────────────────────────────────────
exports.getDashboardStats = async (req, res) => {
  try {
    const [
      totalUsers, totalDrivers, totalBookings, totalReviews,
      pendingDrivers, pendingBookings, completedBookings,
      cancelledBookings, recentBookings, recentUsers
    ] = await Promise.all([
      User.countDocuments({ role: { $ne: 'admin' } }),
      Driver.countDocuments(),
      Booking.countDocuments(),
      Review.countDocuments(),
      Driver.countDocuments({ approvalStatus: 'pending' }),
      Booking.countDocuments({ status: 'pending' }),
      Booking.countDocuments({ status: 'completed' }),
      Booking.countDocuments({ status: 'cancelled' }),
      Booking.find().sort({ createdAt: -1 }).limit(5)
        .populate('customer', 'name email')
        .populate({ path: 'driver', populate: { path: 'user', select: 'name' } }),
      User.find({ role: { $ne: 'admin' } }).sort({ createdAt: -1 }).limit(5),
    ]);

    // Revenue (sum of completed bookings)
    const revenueData = await Booking.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]);
    const totalRevenue = revenueData[0]?.total || 0;

    // Monthly bookings for chart (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyBookings = await Booking.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          count: { $sum: 1 },
          revenue: { $sum: '$totalAmount' },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalDrivers,
        totalBookings,
        totalReviews,
        pendingDrivers,
        pendingBookings,
        completedBookings,
        cancelledBookings,
        totalRevenue: Math.round(totalRevenue * 100) / 100,
      },
      recentBookings,
      recentUsers,
      monthlyBookings,
    });
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ success: false, message: 'Failed to get stats' });
  }
};

// ─── GET /api/admin/users ─────────────────────────────────────────────────────
exports.getAllUsers = async (req, res) => {
  try {
    const { role, search, page = 1, limit = 20 } = req.query;
    const query = {};
    if (role) query.role = role;
    if (search) query.$or = [
      { name: new RegExp(search, 'i') },
      { email: new RegExp(search, 'i') },
    ];

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [users, total] = await Promise.all([
      User.find(query).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit)),
      User.countDocuments(query),
    ]);

    res.json({ success: true, users, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get users' });
  }
};

// ─── PUT /api/admin/users/:id/toggle-status ───────────────────────────────────
exports.toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    user.isActive = !user.isActive;
    await user.save();

    res.json({
      success: true,
      message: `User ${user.isActive ? 'activated' : 'deactivated'}`,
      user: user.toPublicProfile(),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update user' });
  }
};

// ─── GET /api/admin/drivers ───────────────────────────────────────────────────
exports.getAllDrivers = async (req, res) => {
  try {
    const { approvalStatus, search } = req.query;
    const query = {};
    if (approvalStatus) query.approvalStatus = approvalStatus;

    let drivers = await Driver.find(query)
      .populate('user', 'name email phone createdAt isActive')
      .sort({ createdAt: -1 });

    if (search) {
      drivers = drivers.filter((d) =>
        d.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
        d.user?.email?.toLowerCase().includes(search.toLowerCase())
      );
    }

    res.json({ success: true, count: drivers.length, drivers });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get drivers' });
  }
};

// ─── PUT /api/admin/drivers/:id/approve ──────────────────────────────────────
exports.approveDriver = async (req, res) => {
  try {
    const { action, reason } = req.body; // action: 'approve' | 'reject'

    const driver = await Driver.findById(req.params.id).populate('user');
    if (!driver) return res.status(404).json({ success: false, message: 'Driver not found' });

    if (action === 'approve') {
      driver.approvalStatus = 'approved';
      driver.approvedAt = new Date();
      driver.approvedBy = req.user._id;
    } else {
      driver.approvalStatus = 'rejected';
      driver.rejectionReason = reason || 'Application rejected';
    }

    await driver.save();

    res.json({
      success: true,
      message: `Driver ${action}d successfully`,
      driver,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update driver status' });
  }
};

// ─── GET /api/admin/bookings ──────────────────────────────────────────────────
exports.getAllBookings = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const query = {};
    if (status) query.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [bookings, total] = await Promise.all([
      Booking.find(query)
        .populate('customer', 'name email phone')
        .populate({ path: 'driver', populate: { path: 'user', select: 'name email' } })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Booking.countDocuments(query),
    ]);

    res.json({ success: true, bookings, total, page: parseInt(page) });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get bookings' });
  }
};
