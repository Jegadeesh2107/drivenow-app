/**
 * API Utility
 * Axios instance with JWT auth interceptors
 */

import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// ─── Request interceptor: attach JWT token ────────────────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Response interceptor: handle 401 (auto logout) ──────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // Redirect to login (avoid circular import by using window)
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// ─── Auth APIs ────────────────────────────────────────────────────────────────
export const authAPI = {
  register:       (data) => api.post('/auth/register', data),
  login:          (data) => api.post('/auth/login', data),
  getMe:          ()     => api.get('/auth/me'),
  updateProfile:  (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/change-password', data),
};

// ─── Driver APIs ──────────────────────────────────────────────────────────────
export const driverAPI = {
  getAll:            (params) => api.get('/drivers', { params }),
  getById:           (id)     => api.get(`/drivers/${id}`),
  getMyProfile:      ()       => api.get('/drivers/me/profile'),
  updateMyProfile:   (data)   => api.put('/drivers/me/profile', data),
  addAvailability:   (data)   => api.post('/drivers/me/availability', data),
  removeAvailability:(slotId) => api.delete(`/drivers/me/availability/${slotId}`),
  getMyBookings:     ()       => api.get('/drivers/me/bookings'),
  respondToBooking:  (id, data) => api.put(`/drivers/me/bookings/${id}/respond`, data),
  completeBooking:   (id)     => api.put(`/drivers/me/bookings/${id}/complete`),
};

// ─── Booking APIs ─────────────────────────────────────────────────────────────
export const bookingAPI = {
  create:    (data)   => api.post('/bookings', data),
  getMyList: (params) => api.get('/bookings/my', { params }),
  getById:   (id)     => api.get(`/bookings/${id}`),
  cancel:    (id, data) => api.put(`/bookings/${id}/cancel`, data),
};

// ─── Admin APIs ───────────────────────────────────────────────────────────────
export const adminAPI = {
  getStats:        ()       => api.get('/admin/stats'),
  getUsers:        (params) => api.get('/admin/users', { params }),
  toggleUser:      (id)     => api.put(`/admin/users/${id}/toggle-status`),
  getDrivers:      (params) => api.get('/admin/drivers', { params }),
  approveDriver:   (id, data) => api.put(`/admin/drivers/${id}/approve`, data),
  getBookings:     (params) => api.get('/admin/bookings', { params }),
};

// ─── Review APIs ──────────────────────────────────────────────────────────────
export const reviewAPI = {
  create:          (data) => api.post('/reviews', data),
  getForDriver:    (driverId) => api.get(`/reviews/driver/${driverId}`),
};

export default api;
