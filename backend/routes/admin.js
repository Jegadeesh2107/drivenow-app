const express = require('express');
const router = express.Router();
const {
  getDashboardStats, getAllUsers, toggleUserStatus,
  getAllDrivers, approveDriver, getAllBookings
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin'));

router.get('/stats', getDashboardStats);
router.get('/users', getAllUsers);
router.put('/users/:id/toggle-status', toggleUserStatus);
router.get('/drivers', getAllDrivers);
router.put('/drivers/:id/approve', approveDriver);
router.get('/bookings', getAllBookings);

module.exports = router;
