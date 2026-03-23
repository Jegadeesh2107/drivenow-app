import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/shared/DashboardLayout';
import StatusBadge from '../../components/shared/StatusBadge';
import StarRating from '../../components/shared/StarRating';
import { bookingAPI, driverAPI } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

export default function CustomerDashboard() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [featuredDrivers, setFeaturedDrivers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [bRes, dRes] = await Promise.all([
          bookingAPI.getMyList(),
          driverAPI.getAll({ limit: 3 }),
        ]);
        setBookings(bRes.data.bookings || []);
        setFeaturedDrivers(dRes.data.drivers?.slice(0, 3) || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const stats = [
    { label: 'Total Bookings',    value: bookings.length,                                            icon: '📋', color: 'from-blue-400 to-blue-600' },
    { label: 'Completed Rides',   value: bookings.filter(b => b.status === 'completed').length,       icon: '✅', color: 'from-green-400 to-green-600' },
    { label: 'Active Bookings',   value: bookings.filter(b => ['pending','accepted'].includes(b.status)).length, icon: '🔄', color: 'from-orange-400 to-orange-600' },
    { label: 'Cancelled',         value: bookings.filter(b => b.status === 'cancelled').length,       icon: '❌', color: 'from-red-400 to-red-600' },
  ];

  const recent = bookings.slice(0, 5);

  return (
    <DashboardLayout title="Dashboard">
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="space-y-8">
          {/* Welcome banner */}
          <div className="bg-gradient-to-r from-orange-500 to-amber-500 rounded-2xl p-6 text-white shadow-lg shadow-orange-100">
            <h2 className="font-display font-bold text-2xl mb-1">Hello, {user?.name?.split(' ')[0]}! 👋</h2>
            <p className="text-orange-100 mb-4">Ready for your next journey?</p>
            <Link to="/customer/drivers" className="inline-flex items-center gap-2 bg-white text-orange-600 font-semibold px-5 py-2.5 rounded-xl hover:bg-orange-50 transition-colors shadow-sm">
              🔍 Find a Driver
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map(({ label, value, icon, color }) => (
              <div key={label} className="stat-card">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center text-lg mb-3 shadow-md`}>
                  {icon}
                </div>
                <p className="text-2xl font-display font-bold text-gray-900">{value}</p>
                <p className="text-sm text-gray-500 mt-0.5">{label}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Recent bookings */}
            <div className="lg:col-span-2 card">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-display font-semibold text-gray-900">Recent Bookings</h3>
                <Link to="/customer/bookings" className="text-sm text-orange-500 hover:text-orange-600 font-medium">View all →</Link>
              </div>
              {recent.length === 0 ? (
                <div className="text-center py-10 text-gray-400">
                  <p className="text-4xl mb-3">🚗</p>
                  <p className="font-medium">No bookings yet</p>
                  <Link to="/customer/drivers" className="mt-3 inline-block text-sm text-orange-500 hover:underline">Book your first ride →</Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {recent.map((b) => (
                    <div key={b._id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                      <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center text-orange-600 font-bold text-sm flex-shrink-0">
                        {b.driver?.user?.name?.[0] || 'D'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm text-gray-900 truncate">{b.driver?.user?.name || 'Driver'}</p>
                        <p className="text-xs text-gray-500">{b.bookingDate} • {b.startTime} • {b.duration}h</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <StatusBadge status={b.status} />
                        <p className="text-xs text-gray-500 mt-1">${b.totalAmount}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Featured drivers */}
            <div className="card">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-display font-semibold text-gray-900">Top Drivers</h3>
                <Link to="/customer/drivers" className="text-sm text-orange-500 hover:text-orange-600 font-medium">See all →</Link>
              </div>
              <div className="space-y-4">
                {featuredDrivers.map((driver) => (
                  <div key={driver._id} className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-orange-300 to-orange-500 flex items-center justify-center text-white font-bold flex-shrink-0">
                      {driver.user?.name?.[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-gray-900 truncate">{driver.user?.name}</p>
                      <StarRating rating={driver.rating} size="sm" />
                    </div>
                    <Link
                      to={`/customer/book/${driver._id}`}
                      className="text-xs bg-orange-500 text-white px-3 py-1.5 rounded-lg hover:bg-orange-600 transition-colors font-medium flex-shrink-0"
                    >
                      Book
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
