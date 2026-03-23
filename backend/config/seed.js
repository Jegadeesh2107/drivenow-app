/**
 * Database Seed Script - India / Tamil Nadu Edition
 * Run: node config/seed.js
 */

const mongoose = require('mongoose');
const dotenv   = require('dotenv');
dotenv.config();

const User    = require('../models/User');
const Driver  = require('../models/Driver');
const Booking = require('../models/Booking');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/drivenow';

const seed = async () => {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB');

  await User.deleteMany({});
  await Driver.deleteMany({});
  await Booking.deleteMany({});
  console.log('Cleared existing data');

  const admin = await User.create({
    name: 'Admin User', email: 'admin@drivenow.com',
    phone: '+91-98765-00001', password: 'Admin@123', role: 'admin',
  });
  console.log('Admin created:', admin.email);

  const customers = await User.create([
    { name: 'Arun Kumar',    email: 'arun@example.com',  phone: '+91-98765-11111', password: 'Pass@123', role: 'customer' },
    { name: 'Priya Devi',    email: 'priya@example.com', phone: '+91-98765-22222', password: 'Pass@123', role: 'customer' },
    { name: 'Ramesh Babu',   email: 'ramesh@example.com',phone: '+91-98765-33333', password: 'Pass@123', role: 'customer' },
  ]);
  console.log('Customers created:', customers.length);

  const driverUsers = await User.create([
    { name: 'Murugan Selvam', email: 'murugan@driver.com', phone: '+91-98765-44444', password: 'Pass@123', role: 'driver' },
    { name: 'Karthik Raja',   email: 'karthik@driver.com', phone: '+91-98765-55555', password: 'Pass@123', role: 'driver' },
    { name: 'Suresh Pandian', email: 'suresh@driver.com',  phone: '+91-98765-66666', password: 'Pass@123', role: 'driver' },
    { name: 'Vijay Kumar',    email: 'vijay@driver.com',   phone: '+91-98765-77777', password: 'Pass@123', role: 'driver' },
  ]);

  const driversData = [
    {
      user: driverUsers[0]._id, licenseNumber: 'TN-01-2024-001',
      experience: 8, vehicleType: 'Luxury', hourlyRate: 800,
      rating: 4.8, ratingSum: 240, totalRatings: 50,
      completedTrips: 120, totalTrips: 125,
      approvalStatus: 'approved', city: 'Chennai', state: 'Tamil Nadu',
      bio: 'Professional chauffeur with 8 years experience. Expert in Chennai city routes and highway driving.',
      languages: ['Tamil', 'English', 'Hindi'], isAvailableNow: true,
    },
    {
      user: driverUsers[1]._id, licenseNumber: 'TN-02-2024-002',
      experience: 5, vehicleType: 'SUV', hourlyRate: 600,
      rating: 4.6, ratingSum: 184, totalRatings: 40,
      completedTrips: 95, totalTrips: 100,
      approvalStatus: 'approved', city: 'Coimbatore', state: 'Tamil Nadu',
      bio: 'Friendly and punctual driver. Expert in Coimbatore and surrounding areas.',
      languages: ['Tamil', 'English'], isAvailableNow: true,
    },
    {
      user: driverUsers[2]._id, licenseNumber: 'TN-03-2024-003',
      experience: 3, vehicleType: 'Sedan', hourlyRate: 400,
      rating: 4.4, ratingSum: 132, totalRatings: 30,
      completedTrips: 60, totalTrips: 65,
      approvalStatus: 'approved', city: 'Madurai', state: 'Tamil Nadu',
      bio: 'Safe and reliable driver. Perfect for Madurai temple visits and daily commutes.',
      languages: ['Tamil', 'English'], isAvailableNow: false,
    },
    {
      user: driverUsers[3]._id, licenseNumber: 'TN-04-2024-004',
      experience: 6, vehicleType: 'Van', hourlyRate: 500,
      rating: 4.7, ratingSum: 141, totalRatings: 30,
      completedTrips: 80, totalTrips: 85,
      approvalStatus: 'pending', city: 'Tiruchirappalli', state: 'Tamil Nadu',
      bio: 'Group transportation specialist. Comfortable vans for family trips across Tamil Nadu.',
      languages: ['Tamil'], isAvailableNow: false,
    },
  ];

  const drivers = await Driver.create(driversData);
  console.log('Drivers created:', drivers.length);

  const today    = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const formatDate = (d) => d.toISOString().split('T')[0];

  drivers[0].availability = [
    { date: formatDate(today),    startTime: '08:00', endTime: '12:00' },
    { date: formatDate(today),    startTime: '14:00', endTime: '20:00' },
    { date: formatDate(tomorrow), startTime: '09:00', endTime: '17:00' },
  ];
  await drivers[0].save();

  drivers[1].availability = [
    { date: formatDate(today),    startTime: '10:00', endTime: '18:00' },
    { date: formatDate(tomorrow), startTime: '08:00', endTime: '16:00' },
  ];
  await drivers[1].save();

  await Booking.create({
    customer:        customers[0]._id,
    driver:          drivers[0]._id,
    pickupLocation:  'Chennai Central Railway Station',
    dropLocation:    'Chennai Airport (MAA)',
    bookingDate:     formatDate(tomorrow),
    startTime:       '09:00',
    duration:        3,
    hourlyRate:      drivers[0].hourlyRate,
    totalAmount:     drivers[0].hourlyRate * 3,
    purpose:         'Airport Transfer',
    status:          'accepted',
    acceptedAt:      new Date(),
  });

  console.log('Sample booking created');
  console.log('\n✅ Seed complete!');
  console.log('─────────────────────────────────────');
  console.log('Admin:    admin@drivenow.com / Admin@123');
  console.log('Customer: arun@example.com   / Pass@123');
  console.log('Driver:   murugan@driver.com / Pass@123');
  console.log('─────────────────────────────────────');
  process.exit(0);
};

seed().catch((err) => { console.error(err); process.exit(1); });
