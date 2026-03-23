import React, { useState, useCallback } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const [searchParams] = useSearchParams();
  const defaultRole = searchParams.get('role') === 'driver' ? 'driver' : 'customer';

  const [role, setRole]       = useState(defaultRole);
  const [name, setName]       = useState('');
  const [email, setEmail]     = useState('');
  const [phone, setPhone]     = useState('');
  const [password, setPassword]         = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Driver fields
  const [licenseNumber, setLicenseNumber] = useState('');
  const [experience, setExperience]       = useState('');
  const [vehicleType, setVehicleType]     = useState('Sedan');
  const [hourlyRate, setHourlyRate]       = useState('500');
  const [bio, setBio]                     = useState('');
  const [city, setCity]                   = useState('');
  const [state, setState]                 = useState('');

  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);
  const { register }          = useAuth();
  const navigate              = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) { setError('Passwords do not match'); return; }
    setError(''); setLoading(true);
    try {
      const payload = { name, email, phone, password, role };
      if (role === 'driver') {
        payload.driverDetails = { licenseNumber, experience, vehicleType, hourlyRate, bio, city, state };
      }
      await register(payload);
      navigate(role === 'driver' ? '/driver' : '/customer', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const tamilNaduCities = ['Chennai','Coimbatore','Madurai','Tiruchirappalli','Salem','Tirunelveli','Tiruppur','Vellore','Erode','Thoothukudi','Dindigul','Thanjavur','Ranipet','Sivakasi','Karur','Udhagamandalam','Hosur','Nagercoil','Kanchipuram','Kumarapalayam'];

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <div className="w-12 h-12 bg-gradient-to-br from-orange-400 to-orange-600 rounded-2xl flex items-center justify-center shadow-lg">
              <span className="text-white text-2xl">🚗</span>
            </div>
            <span className="font-display font-bold text-2xl text-gray-900">Drive<span className="text-orange-500">Now</span></span>
          </Link>
          <h2 className="mt-6 font-display font-bold text-3xl text-gray-900">Create Account</h2>
          <p className="mt-2 text-gray-500">Join thousands of happy users across Tamil Nadu</p>
        </div>

        {/* Role selector */}
        <div className="flex rounded-2xl bg-gray-100 p-1 mb-6">
          {[
            { value: 'customer', label: '👤 I need a driver' },
            { value: 'driver',   label: '🚗 I am a driver'   },
          ].map(({ value, label }) => (
            <button key={value} type="button" onClick={() => setRole(value)}
              className={`flex-1 py-3 px-4 rounded-xl text-sm font-semibold transition-all ${role === value ? 'bg-white shadow-md text-orange-600' : 'text-gray-500 hover:text-gray-700'}`}
            >{label}</button>
          ))}
        </div>

        <div className="card shadow-xl border border-gray-100">
          {error && (
            <div className="mb-5 p-4 bg-red-50 border border-red-100 rounded-xl text-red-600 text-sm flex items-center gap-2">
              <span>⚠️</span> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" autoComplete="off">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name</label>
                <input className="input-field" placeholder="உங்கள் பெயர்" value={name} onChange={e => setName(e.target.value)} required autoComplete="off" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Phone</label>
                <input className="input-field" type="tel" placeholder="+91 98765 43210" value={phone} onChange={e => setPhone(e.target.value)} required autoComplete="off" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Email</label>
              <input className="input-field" type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} required autoComplete="off" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Password</label>
                <input className="input-field" type="password" placeholder="Min 6 chars" value={password} onChange={e => setPassword(e.target.value)} required autoComplete="new-password" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Confirm Password</label>
                <input className="input-field" type="password" placeholder="Repeat password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required autoComplete="new-password" />
              </div>
            </div>

            {role === 'driver' && (
              <div className="border-t border-gray-100 pt-4 space-y-4">
                <p className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                  <span className="text-orange-500">🚗</span> Driver Details
                </p>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">License Number</label>
                    <input className="input-field" placeholder="TN-01-2024-XXX" value={licenseNumber} onChange={e => setLicenseNumber(e.target.value)} required autoComplete="off" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Experience (years)</label>
                    <input className="input-field" type="number" placeholder="5" value={experience} onChange={e => setExperience(e.target.value)} required autoComplete="off" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Vehicle Type</label>
                    <select className="input-field" value={vehicleType} onChange={e => setVehicleType(e.target.value)}>
                      {['Sedan','SUV','Luxury','Van','Sports'].map(v => <option key={v}>{v}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Hourly Rate (₹)</label>
                    <input className="input-field" type="number" placeholder="500" value={hourlyRate} onChange={e => setHourlyRate(e.target.value)} required autoComplete="off" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">City</label>
                    <select className="input-field" value={city} onChange={e => setCity(e.target.value)}>
                      <option value="">Select City</option>
                      {tamilNaduCities.map(c => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">State</label>
                    <select className="input-field" value={state} onChange={e => setState(e.target.value)}>
                      <option value="">Select State</option>
                      <option value="Tamil Nadu">Tamil Nadu</option>
                      <option value="Kerala">Kerala</option>
                      <option value="Karnataka">Karnataka</option>
                      <option value="Andhra Pradesh">Andhra Pradesh</option>
                      <option value="Maharashtra">Maharashtra</option>
                      <option value="Delhi">Delhi</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            <button type="submit" className="btn-primary w-full py-3 text-base mt-2" disabled={loading}>
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Creating account...
                </span>
              ) : `Create ${role === 'driver' ? 'Driver' : 'Customer'} Account →`}
            </button>
          </form>
        </div>

        <p className="text-center mt-6 text-gray-500 text-sm">
          Already have an account?{' '}
          <Link to="/login" className="text-orange-500 font-semibold hover:text-orange-600">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
