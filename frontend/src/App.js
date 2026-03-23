import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Auth Pages
import LoginPage     from './pages/LoginPage';
import RegisterPage  from './pages/RegisterPage';

// Shared
import LandingPage   from './pages/LandingPage';

// Customer Pages
import CustomerDashboard from './pages/customer/CustomerDashboard';
import DriversPage       from './pages/customer/DriversPage';
import DriverDetailPage  from './pages/customer/DriverDetailPage';
import BookingPage       from './pages/customer/BookingPage';
import MyBookingsPage    from './pages/customer/MyBookingsPage';
import CustomerProfile   from './pages/customer/CustomerProfile';

// Driver Pages
import DriverDashboard   from './pages/driver/DriverDashboard';
import DriverBookings    from './pages/driver/DriverBookings';
import DriverAvailability from './pages/driver/DriverAvailability';
import DriverProfile     from './pages/driver/DriverProfile';

// Admin Pages
import AdminDashboard    from './pages/admin/AdminDashboard';
import AdminUsers        from './pages/admin/AdminUsers';
import AdminDrivers      from './pages/admin/AdminDrivers';
import AdminBookings     from './pages/admin/AdminBookings';

import './index.css';

// ─── Protected Route Wrapper ──────────────────────────────────────────────────
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-gray-500 font-medium">Loading DriveNow...</p>
      </div>
    </div>
  );

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to={getDashboardPath(user?.role)} replace />;
  }
  return children;
};

const getDashboardPath = (role) => {
  if (role === 'admin')    return '/admin';
  if (role === 'driver')   return '/driver';
  if (role === 'customer') return '/customer';
  return '/';
};

// ─── Public Only (redirects logged in users) ──────────────────────────────────
const PublicOnly = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to={getDashboardPath(user.role)} replace />;
  return children;
};

function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/"        element={<LandingPage />} />
      <Route path="/login"   element={<PublicOnly><LoginPage /></PublicOnly>} />
      <Route path="/register" element={<PublicOnly><RegisterPage /></PublicOnly>} />

      {/* Customer Routes */}
      <Route path="/customer" element={<ProtectedRoute allowedRoles={['customer']}><CustomerDashboard /></ProtectedRoute>} />
      <Route path="/customer/drivers" element={<ProtectedRoute allowedRoles={['customer']}><DriversPage /></ProtectedRoute>} />
      <Route path="/customer/drivers/:id" element={<ProtectedRoute allowedRoles={['customer']}><DriverDetailPage /></ProtectedRoute>} />
      <Route path="/customer/book/:driverId" element={<ProtectedRoute allowedRoles={['customer']}><BookingPage /></ProtectedRoute>} />
      <Route path="/customer/bookings" element={<ProtectedRoute allowedRoles={['customer']}><MyBookingsPage /></ProtectedRoute>} />
      <Route path="/customer/profile" element={<ProtectedRoute allowedRoles={['customer']}><CustomerProfile /></ProtectedRoute>} />

      {/* Driver Routes */}
      <Route path="/driver" element={<ProtectedRoute allowedRoles={['driver']}><DriverDashboard /></ProtectedRoute>} />
      <Route path="/driver/bookings" element={<ProtectedRoute allowedRoles={['driver']}><DriverBookings /></ProtectedRoute>} />
      <Route path="/driver/availability" element={<ProtectedRoute allowedRoles={['driver']}><DriverAvailability /></ProtectedRoute>} />
      <Route path="/driver/profile" element={<ProtectedRoute allowedRoles={['driver']}><DriverProfile /></ProtectedRoute>} />

      {/* Admin Routes */}
      <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute allowedRoles={['admin']}><AdminUsers /></ProtectedRoute>} />
      <Route path="/admin/drivers" element={<ProtectedRoute allowedRoles={['admin']}><AdminDrivers /></ProtectedRoute>} />
      <Route path="/admin/bookings" element={<ProtectedRoute allowedRoles={['admin']}><AdminBookings /></ProtectedRoute>} />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}
