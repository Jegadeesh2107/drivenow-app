import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import DashboardLayout from '../../components/shared/DashboardLayout';
import StatusBadge from '../../components/shared/StatusBadge';
import { adminAPI } from '../../utils/api';

const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const PIE_COLORS  = ['#f97316','#3b82f6','#10b981','#ef4444'];

export default function AdminDashboard() {
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getStats().then(r => setData(r.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <DashboardLayout title="Admin Dashboard">
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
      </div>
    </DashboardLayout>
  );

  const { stats, recentBookings = [], recentUsers = [], monthlyBookings = [] } = data || {};

  const statCards = [
    { label: 'Total Users',      value: stats?.totalUsers,      icon: '👥', color: 'from-blue-400 to-blue-600',    link: '/admin/users' },
    { label: 'Total Drivers',    value: stats?.totalDrivers,    icon: '🚗', color: 'from-orange-400 to-orange-600', link: '/admin/drivers' },
    { label: 'Total Bookings',   value: stats?.totalBookings,   icon: '📋', color: 'from-purple-400 to-purple-600', link: '/admin/bookings' },
    { label: 'Revenue',          value: `$${stats?.totalRevenue?.toFixed(0)}`, icon: '💰', color: 'from-green-400 to-green-600', link: null },
    { label: 'Pending Drivers',  value: stats?.pendingDrivers,  icon: '⏳', color: 'from-yellow-400 to-yellow-600', link: '/admin/drivers?status=pending' },
    { label: 'Pending Bookings', value: stats?.pendingBookings, icon: '🔔', color: 'from-red-400 to-red-600',    link: '/admin/bookings?status=pending' },
    { label: 'Completed Trips',  value: stats?.completedBookings,icon: '✅', color: 'from-teal-400 to-teal-600',  link: null },
    { label: 'Total Reviews',    value: stats?.totalReviews,    icon: '⭐', color: 'from-pink-400 to-pink-600',   link: null },
  ];

  // Chart data
  const chartData = monthlyBookings.map(m => ({
    name: MONTH_NAMES[(m._id?.month || 1) - 1],
    Bookings: m.count,
    Revenue: Math.round(m.revenue),
  }));

  const pieData = [
    { name: 'Completed',  value: stats?.completedBookings  || 0 },
    { name: 'Pending',    value: stats?.pendingBookings     || 0 },
    { name: 'Cancelled',  value: stats?.cancelledBookings   || 0 },
    { name: 'Other',      value: Math.max(0, (stats?.totalBookings || 0) - (stats?.completedBookings||0) - (stats?.pendingBookings||0) - (stats?.cancelledBookings||0)) },
  ].filter(d => d.value > 0);

  return (
    <DashboardLayout title="Admin Dashboard">
      <div className="space-y-6">
        {/* Stat cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map(({ label, value, icon, color, link }) => {
            const content = (
              <div className={`stat-card ${link ? 'hover:shadow-md cursor-pointer' : ''} transition-shadow`}>
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center text-lg mb-3 shadow`}>{icon}</div>
                <p className="text-2xl font-display font-bold text-gray-900">{value ?? '—'}</p>
                <p className="text-sm text-gray-500 mt-0.5">{label}</p>
              </div>
            );
            return link ? <Link key={label} to={link}>{content}</Link> : <div key={label}>{content}</div>;
          })}
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Monthly bookings bar chart */}
          <div className="lg:col-span-2 card">
            <h3 className="font-display font-semibold text-gray-900 mb-4">Monthly Bookings & Revenue</h3>
            {chartData.length === 0 ? (
              <p className="text-center text-gray-400 text-sm py-10">No data yet</p>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={chartData}>
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                  <Bar dataKey="Bookings" fill="#f97316" radius={[6,6,0,0]} />
                  <Bar dataKey="Revenue"  fill="#3b82f6" radius={[6,6,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Booking status pie */}
          <div className="card">
            <h3 className="font-display font-semibold text-gray-900 mb-4">Booking Status</h3>
            {pieData.length === 0 ? (
              <p className="text-center text-gray-400 text-sm py-10">No bookings yet</p>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
                    {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Legend iconType="circle" iconSize={8} />
                  <Tooltip contentStyle={{ borderRadius: '12px', border: 'none' }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Recent activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent bookings */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-semibold text-gray-900">Recent Bookings</h3>
              <Link to="/admin/bookings" className="text-sm text-orange-500 hover:text-orange-600 font-medium">View all →</Link>
            </div>
            {recentBookings.length === 0 ? (
              <p className="text-center text-gray-400 text-sm py-6">No bookings yet</p>
            ) : (
              <div className="space-y-3">
                {recentBookings.map(b => (
                  <div key={b._id} className="flex items-center gap-3 p-2 rounded-xl hover:bg-gray-50">
                    <div className="w-9 h-9 rounded-xl bg-orange-100 flex items-center justify-center text-orange-700 font-bold text-sm flex-shrink-0">
                      {b.customer?.name?.[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900 truncate">{b.customer?.name}</p>
                      <p className="text-xs text-gray-500">{b.bookingDate} • {b.driver?.user?.name}</p>
                    </div>
                    <StatusBadge status={b.status} />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent users */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-semibold text-gray-900">Recent Users</h3>
              <Link to="/admin/users" className="text-sm text-orange-500 hover:text-orange-600 font-medium">View all →</Link>
            </div>
            {recentUsers.length === 0 ? (
              <p className="text-center text-gray-400 text-sm py-6">No users yet</p>
            ) : (
              <div className="space-y-3">
                {recentUsers.map(u => (
                  <div key={u._id} className="flex items-center gap-3 p-2 rounded-xl hover:bg-gray-50">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold text-sm flex-shrink-0 ${
                      u.role === 'driver' ? 'bg-blue-500' : 'bg-purple-500'
                    }`}>
                      {u.name?.[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900 truncate">{u.name}</p>
                      <p className="text-xs text-gray-500 truncate">{u.email}</p>
                    </div>
                    <span className={`badge ${u.role === 'driver' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
                      {u.role}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
