/**
 * Driver Model
 * Extended profile for driver users
 */

const mongoose = require('mongoose');

const AvailabilitySlotSchema = new mongoose.Schema({
  date: { type: String, required: true },   // "YYYY-MM-DD"
  startTime: { type: String, required: true }, // "HH:MM"
  endTime: { type: String, required: true },   // "HH:MM"
  isBooked: { type: Boolean, default: false },
});

const DriverSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    licenseNumber: {
      type: String,
      required: [true, 'License number is required'],
      unique: true,
      trim: true,
    },
    experience: {
      type: Number, // Years of experience
      required: [true, 'Experience is required'],
      min: 0,
    },
    vehicleType: {
      type: String,
      enum: ['Sedan', 'SUV', 'Luxury', 'Van', 'Sports'],
      default: 'Sedan',
    },
    languages: {
      type: [String],
      default: ['English'],
    },
    bio: {
      type: String,
      maxlength: [500, 'Bio cannot exceed 500 characters'],
      default: '',
    },
    // Rating system
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    totalRatings: {
      type: Number,
      default: 0,
    },
    ratingSum: {
      type: Number,
      default: 0,
    },
    // Availability
    availability: [AvailabilitySlotSchema],
    isAvailableNow: {
      type: Boolean,
      default: false,
    },
    // Admin approval
    approvalStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    approvedAt: { type: Date },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    rejectionReason: { type: String },

    // Stats
    totalTrips: { type: Number, default: 0 },
    completedTrips: { type: Number, default: 0 },
    cancelledTrips: { type: Number, default: 0 },

    // Hourly rate
    hourlyRate: {
      type: Number,
      required: true,
      min: 0,
      default: 15,
    },

    // Location (city they operate in)
    city: { type: String, default: '' },
    state: { type: String, default: '' },
  },
  {
    timestamps: true,
  }
);

// ─── Virtual: Average Rating ──────────────────────────────────────────────────
DriverSchema.virtual('averageRating').get(function () {
  if (this.totalRatings === 0) return 0;
  return Math.round((this.ratingSum / this.totalRatings) * 10) / 10;
});

// Ensure virtuals are included in JSON output
DriverSchema.set('toJSON', { virtuals: true });
DriverSchema.set('toObject', { virtuals: true });

// ─── Method: Update Rating ────────────────────────────────────────────────────
DriverSchema.methods.addRating = function (newRating) {
  this.ratingSum += newRating;
  this.totalRatings += 1;
  this.rating = Math.round((this.ratingSum / this.totalRatings) * 10) / 10;
  return this.save();
};

module.exports = mongoose.model('Driver', DriverSchema);
