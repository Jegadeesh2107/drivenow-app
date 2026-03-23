/**
 * Booking Model
 * Tracks all driver booking requests
 */

const mongoose = require('mongoose');

const BookingSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    driver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Driver',
      required: true,
    },
    // Booking details
    pickupLocation: {
      type: String,
      required: [true, 'Pickup location is required'],
      trim: true,
    },
    dropLocation: {
      type: String,
      trim: true,
      default: '',
    },
    bookingDate: {
      type: String, // "YYYY-MM-DD"
      required: [true, 'Booking date is required'],
    },
    startTime: {
      type: String, // "HH:MM"
      required: [true, 'Start time is required'],
    },
    duration: {
      type: Number, // Hours
      required: [true, 'Duration is required'],
      min: 1,
      max: 24,
    },
    endTime: {
      type: String, // "HH:MM" - calculated
    },
    // Pricing
    hourlyRate: {
      type: Number,
      required: true,
    },
    totalAmount: {
      type: Number,
      required: true,
    },
    // Purpose of booking
    purpose: {
      type: String,
      enum: ['Personal', 'Corporate', 'Airport Transfer', 'Wedding', 'Tour', 'Other'],
      default: 'Personal',
    },
    specialRequests: {
      type: String,
      maxlength: [300, 'Special requests cannot exceed 300 characters'],
      default: '',
    },
    // Status tracking
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'in-progress', 'completed', 'cancelled'],
      default: 'pending',
    },
    // Status timestamps
    acceptedAt: { type: Date },
    rejectedAt: { type: Date },
    startedAt: { type: Date },
    completedAt: { type: Date },
    cancelledAt: { type: Date },

    // Rejection / cancellation reason
    rejectionReason: { type: String },
    cancellationReason: { type: String },
    cancelledBy: { type: String, enum: ['customer', 'driver', 'admin'] },

    // Review (after completion)
    isReviewed: { type: Boolean, default: false },
    review: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Review',
    },

    // Driver response
    driverNote: { type: String },
  },
  {
    timestamps: true,
  }
);

// ─── Pre-save: Calculate end time and total amount ────────────────────────────
BookingSchema.pre('save', function (next) {
  if (this.startTime && this.duration) {
    const [hours, minutes] = this.startTime.split(':').map(Number);
    const endHours = hours + Math.floor(this.duration);
    const endMinutes = minutes + Math.round((this.duration % 1) * 60);
    const finalHours = (endHours + Math.floor(endMinutes / 60)) % 24;
    const finalMinutes = endMinutes % 60;
    this.endTime = `${String(finalHours).padStart(2, '0')}:${String(finalMinutes).padStart(2, '0')}`;
  }

  if (this.hourlyRate && this.duration) {
    this.totalAmount = Math.round(this.hourlyRate * this.duration * 100) / 100;
  }
  next();
});

module.exports = mongoose.model('Booking', BookingSchema);
