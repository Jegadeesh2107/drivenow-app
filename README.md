# 🚗 DriveNow — Acting Car Driver Booking System

A full-stack web application for booking professional drivers.

---

## 📁 Project Structure

```
drivenow/
├── backend/
│   ├── config/
│   │   └── seed.js              # Database seeder
│   ├── controllers/
│   │   ├── authController.js    # Register, login, profile
│   │   ├── driverController.js  # Driver profiles, availability, bookings
│   │   ├── bookingController.js # Create, cancel bookings
│   │   ├── adminController.js   # Admin dashboard, user/driver management
│   │   └── reviewController.js  # Reviews and ratings
│   ├── middleware/
│   │   └── auth.js              # JWT protect + authorize middleware
│   ├── models/
│   │   ├── User.js              # User schema (admin/customer/driver)
│   │   ├── Driver.js            # Driver profile schema
│   │   ├── Booking.js           # Booking schema
│   │   └── Review.js            # Review schema
│   ├── routes/
│   │   ├── auth.js
│   │   ├── users.js
│   │   ├── drivers.js
│   │   ├── bookings.js
│   │   ├── admin.js
│   │   └── reviews.js
│   ├── .env                     # Environment variables
│   ├── package.json
│   └── server.js                # Entry point
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   └── shared/
    │   │       ├── DashboardLayout.js  # Sidebar + topbar layout
    │   │       ├── DriverCard.js       # Reusable driver card
    │   │       ├── StarRating.js       # Star rating component
    │   │       └── StatusBadge.js      # Booking status badge
    │   ├── context/
    │   │   └── AuthContext.js          # Global auth state
    │   ├── pages/
    │   │   ├── LandingPage.js
    │   │   ├── LoginPage.js
    │   │   ├── RegisterPage.js
    │   │   ├── customer/
    │   │   │   ├── CustomerDashboard.js
    │   │   │   ├── DriversPage.js
    │   │   │   ├── DriverDetailPage.js
    │   │   │   ├── BookingPage.js
    │   │   │   ├── MyBookingsPage.js
    │   │   │   └── CustomerProfile.js
    │   │   ├── driver/
    │   │   │   ├── DriverDashboard.js
    │   │   │   ├── DriverBookings.js
    │   │   │   ├── DriverAvailability.js
    │   │   │   └── DriverProfile.js
    │   │   └── admin/
    │   │       ├── AdminDashboard.js
    │   │       ├── AdminUsers.js
    │   │       ├── AdminDrivers.js
    │   │       └── AdminBookings.js
    │   ├── utils/
    │   │   └── api.js            # Axios instance + all API calls
    │   ├── App.js                # Router + protected routes
    │   ├── index.js
    │   └── index.css             # Tailwind + custom styles
    ├── .env
    ├── package.json
    └── tailwind.config.js
```

---

## 🚀 Setup Instructions

### Step 1 — Prerequisites

Make sure you have installed:
- Node.js v18+ → https://nodejs.org
- npm v9+
- MongoDB Atlas account (free) → https://mongodb.com/atlas

---

### Step 2 — Clone / Download the Project

```bash
# If using git
git clone <your-repo-url>
cd drivenow

# Or just navigate to the downloaded folder
cd drivenow
```

---

### Step 3 — MongoDB Setup

1. Go to https://mongodb.com/atlas and create a free cluster
2. Click **Connect** → **Connect your application**
3. Copy the connection string (looks like):
   ```
   mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/drivenow
   ```
4. Replace `<password>` with your actual password

---

### Step 4 — Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Edit the .env file
nano .env   # or open in any text editor
```

**Edit `backend/.env`:**
```env
PORT=5000
MONGO_URI=mongodb+srv://YOUR_USERNAME:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/drivenow?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_key_make_this_long_and_random_2024
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:3000
```

```bash
# Seed the database with sample data
node config/seed.js

# Start the backend server
npm run dev
```

You should see:
```
✅ MongoDB connected successfully
🚀 DriveNow server running on port 5000
```

---

### Step 5 — Frontend Setup

```bash
# In a new terminal
cd frontend

# Install dependencies
npm install

# Edit .env if needed (default points to localhost:5000)
```

**`frontend/.env`:**
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_NAME=DriveNow
```

```bash
# Start the React dev server
npm start
```

The app opens at **http://localhost:3000**

---

### Step 6 — Test the App

Use these seeded accounts:

| Role     | Email                | Password   |
|----------|----------------------|------------|
| Admin    | admin@drivenow.com   | Admin@123  |
| Customer | alice@example.com    | Pass@123   |
| Driver   | james@driver.com     | Pass@123   |

Or use the **Quick Demo Access** buttons on the login page.

---

## 🗃️ Database Schema

### Users Collection
```js
{
  name: String,
  email: String (unique),
  phone: String,
  password: String (bcrypt hashed),
  role: 'admin' | 'customer' | 'driver',
  isActive: Boolean,
  lastLogin: Date,
  createdAt, updatedAt
}
```

### Drivers Collection
```js
{
  user: ObjectId → Users,
  licenseNumber: String (unique),
  experience: Number,
  vehicleType: 'Sedan'|'SUV'|'Luxury'|'Van'|'Sports',
  hourlyRate: Number,
  rating: Number,
  totalRatings: Number,
  ratingSum: Number,
  availability: [{ date, startTime, endTime, isBooked }],
  isAvailableNow: Boolean,
  approvalStatus: 'pending'|'approved'|'rejected',
  completedTrips: Number,
  bio, city, state, languages
}
```

### Bookings Collection
```js
{
  customer: ObjectId → Users,
  driver: ObjectId → Drivers,
  pickupLocation: String,
  dropLocation: String,
  bookingDate: String,   // 'YYYY-MM-DD'
  startTime: String,     // 'HH:MM'
  endTime: String,       // auto-calculated
  duration: Number,      // hours
  hourlyRate: Number,
  totalAmount: Number,   // auto-calculated
  purpose: String,
  specialRequests: String,
  status: 'pending'|'accepted'|'rejected'|'in-progress'|'completed'|'cancelled',
  isReviewed: Boolean
}
```

### Reviews Collection
```js
{
  booking: ObjectId → Bookings,
  customer: ObjectId → Users,
  driver: ObjectId → Drivers,
  rating: Number (1–5),
  comment: String,
  punctuality, professionalism, drivingSkill: Number
}
```

---

## 📡 API Endpoints

### Auth
```
POST   /api/auth/register         Register new user
POST   /api/auth/login            Login → returns JWT
GET    /api/auth/me               Get current user (auth required)
PUT    /api/auth/profile          Update profile
PUT    /api/auth/change-password  Change password
```

### Drivers
```
GET    /api/drivers               List approved drivers (public, filterable)
GET    /api/drivers/:id           Get driver details (public)
GET    /api/drivers/me/profile    My driver profile (driver only)
PUT    /api/drivers/me/profile    Update driver profile (driver only)
POST   /api/drivers/me/availability        Add availability slot
DELETE /api/drivers/me/availability/:id    Remove slot
GET    /api/drivers/me/bookings            Get driver's bookings
PUT    /api/drivers/me/bookings/:id/respond Accept or reject booking
PUT    /api/drivers/me/bookings/:id/complete Mark as completed
```

### Bookings
```
POST   /api/bookings              Create booking (customer only)
GET    /api/bookings/my           Get customer's bookings
GET    /api/bookings/:id          Get booking details
PUT    /api/bookings/:id/cancel   Cancel booking
```

### Admin
```
GET    /api/admin/stats                      Dashboard statistics
GET    /api/admin/users                      All users
PUT    /api/admin/users/:id/toggle-status    Activate/deactivate user
GET    /api/admin/drivers                    All drivers
PUT    /api/admin/drivers/:id/approve        Approve/reject driver
GET    /api/admin/bookings                   All bookings
```

### Reviews
```
POST   /api/reviews               Submit review (customer, completed booking)
GET    /api/reviews/driver/:id    Get reviews for a driver (public)
```

---

## 📬 Sample API Requests (Postman)

### Register as Customer
```json
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+1-555-1234",
  "password": "Pass@123",
  "role": "customer"
}
```

### Register as Driver
```json
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "name": "Mike Driver",
  "email": "mike@driver.com",
  "phone": "+1-555-9999",
  "password": "Pass@123",
  "role": "driver",
  "driverDetails": {
    "licenseNumber": "DL-2024-999",
    "experience": 5,
    "vehicleType": "Sedan",
    "hourlyRate": 18,
    "city": "New York",
    "state": "NY"
  }
}
```

### Login
```json
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "alice@example.com",
  "password": "Pass@123"
}
```

### Create Booking (add token to Authorization: Bearer <token>)
```json
POST http://localhost:5000/api/bookings
Authorization: Bearer <your_jwt_token>
Content-Type: application/json

{
  "driverId": "<driver_object_id>",
  "pickupLocation": "123 Main St, New York",
  "dropLocation": "JFK Airport",
  "bookingDate": "2024-12-25",
  "startTime": "09:00",
  "duration": 3,
  "purpose": "Airport Transfer",
  "specialRequests": "Please arrive 5 minutes early"
}
```

### Search Drivers
```
GET http://localhost:5000/api/drivers?vehicleType=Luxury&minRating=4&search=james
```

---

## 🌐 Deployment

### Backend → Render.com (Free)

1. Push code to GitHub
2. Go to https://render.com → New Web Service
3. Connect your GitHub repo, select `backend/` folder
4. Set:
   - Build Command: `npm install`
   - Start Command: `npm start`
5. Add environment variables from `backend/.env`
6. Deploy!

### Frontend → Vercel (Free)

1. Go to https://vercel.com → New Project
2. Import your GitHub repo
3. Set Root Directory to `frontend`
4. Add environment variable:
   ```
   REACT_APP_API_URL=https://your-render-app.onrender.com/api
   ```
5. Deploy!

### Update CORS after deployment

In `backend/.env`:
```
CLIENT_URL=https://your-vercel-app.vercel.app
```

---

## 🔒 Security Features

- Passwords hashed with **bcrypt** (12 salt rounds)
- JWT tokens expire in 7 days
- Role-based access control on all protected routes
- Input validation on all API endpoints
- CORS configured to only allow frontend domain
- Inactive accounts blocked at auth level

---

## ✨ Features Summary

| Feature                     | Customer | Driver | Admin |
|-----------------------------|----------|--------|-------|
| Register / Login            | ✅       | ✅     | ✅    |
| Browse drivers              | ✅       | —      | —     |
| Filter by type/rating/price | ✅       | —      | —     |
| Book a driver               | ✅       | —      | —     |
| Cancel booking              | ✅       | —      | ✅    |
| View booking history        | ✅       | ✅     | ✅    |
| Leave reviews               | ✅       | —      | —     |
| Accept/reject bookings      | —        | ✅     | —     |
| Set availability            | —        | ✅     | —     |
| Go online/offline           | —        | ✅     | —     |
| Approve drivers             | —        | —      | ✅    |
| View all users/drivers      | —        | —      | ✅    |
| Dashboard with charts       | ✅       | ✅     | ✅    |
| Responsive design           | ✅       | ✅     | ✅    |
