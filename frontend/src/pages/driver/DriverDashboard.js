import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/shared/DashboardLayout';
import StatusBadge from '../../components/shared/StatusBadge';
import StarRating from '../../components/shared/StarRating';
import { driverAPI } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

export default function DriverDashboard() {
  const { user } = useAuth();
  const [driver, setDriver]     = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [toggling, setToggling] = useState(false);

  const load = async () => {
    try {
      const [dRes, bRes] = await Promise.all([
        driverAPI.getMyProfile(),
        driverAPI.getMyBookings(),
      ]);
      setDriver(dRes.data.driver);
      setBookings(bRes.data.bookings || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const toggleAvailability = async () => {
    setToggling(true);
    try {
      await driverAPI.updateMyProfile({ isAvailableNow: !driver.isAvailableNow });
      setDriver(d => ({ ...d, isAvailableNow: !d.isAvailableNow }));
    } catch (e) { console.error(e); }
    finally { setToggling(false); }
  };

  const handleRespond = async (bookingId, action) => {
    try {
      await driverAPI.respondToBooking(bookingId, { action });
      load();
    } catch (e) { alert(e.response?.data?.message || 'Failed'); }
  };

  if (loading) return (
    <DashboardLayout title="Driver Dashboard">
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
      </div>
    </DashboardLayout>
  );

  const pending   = bookings.filter(b => b.status === 'pending');
  const upcoming  = bookings.filter(b => b.status === 'accepted');
  const completed = bookings.filter(b => b.status === 'completed');

  const stats = [
    { label: 'Total Bookings',  value: bookings.length,   icon: '📋', color: 'from-blue-400 to-blue-600' },
    { label: 'Pending',         value: pending.length,    icon: '⏳', color: 'from-yellow-400 to-yellow-600' },
    { label: 'Upcoming',        value: upcoming.length,   icon: '🗓', color: 'from-green-400 to-green-600' },
    { label: 'Completed',       value: completed.length,  icon: '✅', color: 'from-purple-400 to-purple-600' },
  ];

  const approvalStatus = driver?.approvalStatus;

  return (
    <DashboardLayout title="Driver Dashboard">
      {/* Approval banner */}
      {approvalStatus === 'pending' && (
        <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-2xl flex items-center gap-3">
          <span className="text-2xl">⏳</span>
          <div>
            <p className="font-semibold text-yellow-800">Account Under Review</p>
            <p className="text-sm text-yellow-700">Your driver account is awaiting admin approval. You'll be notified once approved.</p>
          </div>
        </div>
      )}
      {approvalStatus === 'rejected' && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-3">
          <span className="text-2xl">❌</span>
          <div>
            <p className="font-semibold text-red-800">Application Rejected</p>
            <p className="text-sm text-red-700">{driver?.rejectionReason || 'Contact support for more information.'}</p>
          </div>
        </div>
      )}

      <div className="space-y-6">
        {/* Welcome + availability toggle */}
        <div className="bg-gradient-to-r from-blue-500 to-blue-700 rounded-2xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h2 className="font-display font-bold text-2xl mb-1">Hello, {user?.name?.split(' ')[0]}! 👋</h2>
              <div className="flex items-center gap-2">
                <span className={`w-2.5 h-2.5 rounded-full ${driver?.isAvailableNow ? 'bg-green-400 animate-pulse' : 'bg-gray-300'}`} />
                <p className="text-blue-100 text-sm">
                  {driver?.isAvailableNow ? 'You are available for bookings' : 'You are currently offline'}
                </p>
              </div>
            </div>
            {approvalStatus === 'approved' && (
              <button
                onClick={toggleAvailability}
                disabled={toggling}
                className={`px-5 py-2.5 rounded-xl font-semibold text-sm transition-all ${
                  driver?.isAvailableNow
                    ? 'bg-white/20 hover:bg-white/30 text-white border border-white/30'
                    : 'bg-white text-blue-700 hover:bg-blue-50'
                }`}
              >
                {toggling ? 'Updating...' : driver?.isAvailableNow ? '🔴 Go Offline' : '🟢 Go Online'}
              </button>
            )}
          </div>
          {driver && (
            <div className="mt-4 flex flex-wrap gap-4">
              <div className="bg-white/20 rounded-xl px-4 py-2">
                <p className="text-xs text-blue-200">Rating</p>
                <div className="flex items-center gap-1">
                  <span className="text-yellow-300 text-sm">★</span>
                  <span className="font-bold">{driver.rating?.toFixed(1) || '—'}</span>
                </div>
              </div>
              <div className="bg-white/20 rounded-xl px-4 py-2">
                <p className="text-xs text-blue-200">Earnings/hr</p>
                <p className="font-bold">${driver.hourlyRate}</p>
              </div>
              <div className="bg-white/20 rounded-xl px-4 py-2">
                <p className="text-xs text-blue-200">Trips done</p>
                <p className="font-bold">{driver.completedTrips}</p>
              </div>
            </div>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map(({ label, value, icon, color }) => (
            <div key={label} className="stat-card">
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center text-lg mb-3 shadow`}>{icon}</div>
              <p className="text-2xl font-display font-bold text-gray-900">{value}</p>
              <p className="text-sm text-gray-500 mt-0.5">{label}</p>
            </div>
          ))}
        </div>

        {/* Pending booking requests */}
        {pending.length > 0 && (
          <div className="card border-l-4 border-yellow-400">
            <h3 className="font-display font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <span className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse" />
              Pending Requests ({pending.length})
            </h3>
            <div className="space-y-3">
              {pending.map(b => (
                <div key={b._id} className="p-4 bg-yellow-50 rounded-xl border border-yellow-100">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-gray-900">{b.customer?.name}</p>
                      <p className="text-sm text-gray-500">{b.bookingDate} • {b.startTime} • {b.duration}h • {b.purpose}</p>
                      <p className="text-sm text-gray-600 mt-1">📍 {b.pickupLocation}</p>
                      <p className="text-sm font-semibold text-green-700 mt-1">💰 Total: ${b.totalAmount}</p>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => handleRespond(b._id, 'reject')} className="btn-danger text-xs py-1.5 px-3">Reject</button>
                      <button onClick={() => handleRespond(b._id, 'accept')} className="text-xs bg-green-500 hover:bg-green-600 text-white font-semibold px-4 py-1.5 rounded-xl transition-colors">Accept</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Upcoming bookings */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-semibold text-gray-900">Upcoming Bookings</h3>
            <Link to="/driver/bookings" className="text-sm text-orange-500 hover:text-orange-600 font-medium">View all →</Link>
          </div>
          {upcoming.length === 0 ? (
            <p className="text-center text-gray-400 text-sm py-6">No upcoming bookings</p>
          ) : (
            <div className="space-y-3">
              {upcoming.map(b => (
                <div key={b._id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-gray-50">
                  <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center text-green-700 font-bold text-sm flex-shrink-0">
                    {b.customer?.name?.[0]}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-sm text-gray-900">{b.customer?.name}</p>
                    <p className="text-xs text-gray-500">{b.bookingDate} • {b.startTime} • {b.duration}h</p>
                  </div>
                  <StatusBadge status={b.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
