/**
 * DashboardLayout - Shared sidebar + topbar layout
 */

import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Logo = () => (
  <div className="flex items-center gap-2.5">
    <div className="w-9 h-9 bg-gradient-to-br from-orange-400 to-orange-600 rounded-xl flex items-center justify-center shadow-lg shadow-orange-200">
      <svg viewBox="0 0 24 24" className="w-5 h-5 text-white fill-current">
        <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z"/>
      </svg>
    </div>
    <span className="font-display font-bold text-xl text-gray-900 tracking-tight">Drive<span className="text-orange-500">Now</span></span>
  </div>
);

const navItems = {
  customer: [
    { to: '/customer',          label: 'Dashboard',    icon: '🏠' },
    { to: '/customer/drivers',  label: 'Find Drivers', icon: '🔍' },
    { to: '/customer/bookings', label: 'My Bookings',  icon: '📋' },
    { to: '/customer/profile',  label: 'Profile',      icon: '👤' },
  ],
  driver: [
    { to: '/driver',              label: 'Dashboard',    icon: '🏠' },
    { to: '/driver/bookings',     label: 'Bookings',     icon: '📋' },
    { to: '/driver/availability', label: 'Availability', icon: '📅' },
    { to: '/driver/profile',      label: 'Profile',      icon: '👤' },
  ],
  admin: [
    { to: '/admin',          label: 'Dashboard', icon: '📊' },
    { to: '/admin/users',    label: 'Users',     icon: '👥' },
    { to: '/admin/drivers',  label: 'Drivers',   icon: '🚗' },
    { to: '/admin/bookings', label: 'Bookings',  icon: '📋' },
  ],
};

export default function DashboardLayout({ children, title }) {
  const { user, logout, isAdmin, isDriver } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const role   = isAdmin ? 'admin' : isDriver ? 'driver' : 'customer';
  const links  = navItems[role] || [];

  const handleLogout = () => { logout(); navigate('/login'); };

  const roleColors = {
    admin:    'from-purple-500 to-purple-700',
    driver:   'from-blue-500 to-blue-700',
    customer: 'from-orange-500 to-orange-700',
  };

  const Sidebar = () => (
    <aside className="flex flex-col h-full">
      {/* Logo */}
      <div className="p-5 border-b border-gray-100">
        <Logo />
      </div>

      {/* User info */}
      <div className="p-4 border-b border-gray-100">
        <div className={`flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r ${roleColors[role]} text-white`}>
          <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center font-bold text-lg">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-sm truncate">{user?.name}</p>
            <p className="text-xs text-white/80 capitalize">{role}</p>
          </div>
        </div>
      </div>

      {/* Nav links */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {links.map(({ to, label, icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === `/${role}`}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-150 ${
                isActive
                  ? 'bg-orange-50 text-orange-600 border border-orange-100 shadow-sm'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`
            }
            onClick={() => setSidebarOpen(false)}
          >
            <span className="text-lg">{icon}</span>
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-gray-100">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-red-500 hover:bg-red-50 rounded-xl transition-colors"
        >
          <span>🚪</span> Sign Out
        </button>
      </div>
    </aside>
  );

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Desktop Sidebar */}
      <div className="hidden lg:flex w-64 flex-shrink-0 bg-white border-r border-gray-100 flex-col shadow-sm">
        <Sidebar />
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/40" onClick={() => setSidebarOpen(false)} />
          <div className="relative w-72 bg-white h-full shadow-2xl flex flex-col">
            <Sidebar />
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Topbar */}
        <header className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between shadow-sm flex-shrink-0">
          <div className="flex items-center gap-4">
            <button
              className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
              onClick={() => setSidebarOpen(true)}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <h1 className="font-display font-bold text-xl text-gray-900">{title}</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-500 hidden sm:block">
              Hi, <span className="font-semibold text-gray-700">{user?.name?.split(' ')[0]}</span>!
            </span>
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white font-bold text-sm shadow">
              {user?.name?.[0]?.toUpperCase()}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6 page-enter">
          {children}
        </main>
      </div>
    </div>
  );
}
