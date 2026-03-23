import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);
  const [showPw, setShowPw]     = useState(false);
  const { login }               = useAuth();
  const navigate                = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await login(email, password);
      const path = data.user.role === 'admin'  ? '/admin'
                 : data.user.role === 'driver' ? '/driver' : '/customer';
      navigate(path, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const demoAccounts = [
    { label: 'Customer Demo', email: 'arun@example.com',  password: 'Pass@123'  },
    { label: 'Driver Demo',   email: 'murugan@driver.com',password: 'Pass@123'  },
    { label: 'Admin Demo',    email: 'admin@drivenow.com', password: 'Admin@123' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <div className="w-12 h-12 bg-gradient-to-br from-orange-400 to-orange-600 rounded-2xl flex items-center justify-center shadow-lg shadow-orange-200">
              <span className="text-white text-2xl">Car</span>
            </div>
            <span className="font-display font-bold text-2xl text-gray-900">Drive<span className="text-orange-500">Now</span></span>
          </Link>
          <h2 className="mt-6 font-display font-bold text-3xl text-gray-900">Welcome back</h2>
          <p className="mt-2 text-gray-500">Sign in to your account</p>
        </div>

        <div className="card shadow-xl border border-gray-100">
          {error && (
            <div className="mb-5 p-4 bg-red-50 border border-red-100 rounded-xl text-red-600 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5" autoComplete="off">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Email address</label>
              <input
                type="email"
                className="input-field"
                placeholder="you@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                autoComplete="off"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Password</label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  className="input-field pr-12"
                  placeholder="Your password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  autoComplete="new-password"
                />
                <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  onClick={() => setShowPw(!showPw)}>
                  {showPw ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>
            <button type="submit" className="btn-primary w-full py-3 text-base" disabled={loading}>
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Signing in...
                </span>
              ) : 'Sign In'}
            </button>
          </form>

          <div className="mt-6">
            <p className="text-xs text-center text-gray-400 mb-3 font-medium">Quick Demo Access</p>
            <div className="grid grid-cols-3 gap-2">
              {demoAccounts.map(({ label, email: e, password: p }) => (
                <button key={e} onClick={() => { setEmail(e); setPassword(p); }}
                  className="text-xs p-2.5 bg-gray-50 hover:bg-orange-50 hover:text-orange-700 border border-gray-200 rounded-xl transition-colors text-gray-600 font-medium">
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="text-center mt-6 text-gray-500 text-sm">
          Don't have an account?{' '}
          <Link to="/register" className="text-orange-500 font-semibold hover:text-orange-600">Sign up free</Link>
        </p>
      </div>
    </div>
  );
}
