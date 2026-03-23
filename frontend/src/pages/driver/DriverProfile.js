import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/shared/DashboardLayout';
import StarRating from '../../components/shared/StarRating';
import { driverAPI, authAPI } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

export default function DriverProfile() {
  const { user, updateUser } = useAuth();
  const [driver, setDriver]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [msg, setMsg]         = useState('');
  const [form, setForm]       = useState({
    bio: '', vehicleType: 'Sedan', hourlyRate: '', city: '', state: '', languages: ''
  });
  const [userForm, setUserForm] = useState({ name: user?.name || '', phone: user?.phone || '' });

  useEffect(() => {
    driverAPI.getMyProfile().then(r => {
      const d = r.data.driver;
      setDriver(d);
      setForm({
        bio:         d.bio || '',
        vehicleType: d.vehicleType || 'Sedan',
        hourlyRate:  d.hourlyRate || '',
        city:        d.city || '',
        state:       d.state || '',
        languages:   d.languages?.join(', ') || 'English',
      });
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true); setMsg('');
    try {
      await Promise.all([
        driverAPI.updateMyProfile({ ...form, languages: form.languages.split(',').map(l => l.trim()) }),
        authAPI.updateProfile(userForm),
      ]);
      updateUser({ ...user, ...userForm });
      setMsg('✅ Profile updated!');
    } catch (err) {
      setMsg('❌ ' + (err.response?.data?.message || 'Update failed'));
    } finally { setSaving(false); }
  };

  if (loading) return (
    <DashboardLayout title="Driver Profile">
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
      </div>
    </DashboardLayout>
  );

  return (
    <DashboardLayout title="Driver Profile">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Stats card */}
        {driver && (
          <div className="bg-gradient-to-r from-blue-500 to-blue-700 rounded-2xl p-6 text-white shadow-lg">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-20 h-20 rounded-2xl bg-white/20 flex items-center justify-center text-4xl font-bold">
                {user?.name?.[0]}
              </div>
              <div>
                <h2 className="font-display font-bold text-xl">{user?.name}</h2>
                <p className="text-blue-200 text-sm">{driver.vehicleType} Driver</p>
                <div className="mt-1">
                  <StarRating rating={driver.rating} size="sm" />
                </div>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: 'Completed Trips', value: driver.completedTrips },
                { label: 'Experience',      value: `${driver.experience}y` },
                { label: 'Approval',        value: driver.approvalStatus },
              ].map(({ label, value }) => (
                <div key={label} className="bg-white/20 rounded-xl p-3 text-center">
                  <p className="text-xs text-blue-200">{label}</p>
                  <p className="font-bold capitalize">{value}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Edit form */}
        <div className="card">
          <h3 className="font-display font-semibold text-gray-900 mb-5">Edit Profile</h3>
          {msg && (
            <div className={`mb-4 p-3 rounded-xl text-sm ${msg.startsWith('✅') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'}`}>{msg}</div>
          )}
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name</label>
                <input className="input-field" value={userForm.name} onChange={e => setUserForm(f => ({ ...f, name: e.target.value }))} />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Phone</label>
                <input className="input-field" value={userForm.phone} onChange={e => setUserForm(f => ({ ...f, phone: e.target.value }))} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Vehicle Type</label>
                <select className="input-field" value={form.vehicleType} onChange={e => setForm(f => ({ ...f, vehicleType: e.target.value }))}>
                  {['Sedan','SUV','Luxury','Van','Sports'].map(v => <option key={v}>{v}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Hourly Rate ($)</label>
                <input type="number" className="input-field" value={form.hourlyRate} onChange={e => setForm(f => ({ ...f, hourlyRate: e.target.value }))} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">City</label>
                <input className="input-field" placeholder="New York" value={form.city} onChange={e => setForm(f => ({ ...f, city: e.target.value }))} />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">State</label>
                <input className="input-field" placeholder="NY" value={form.state} onChange={e => setForm(f => ({ ...f, state: e.target.value }))} />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Languages (comma-separated)</label>
              <input className="input-field" placeholder="English, Spanish" value={form.languages} onChange={e => setForm(f => ({ ...f, languages: e.target.value }))} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Bio</label>
              <textarea className="input-field resize-none" rows={3} placeholder="Tell customers about yourself..." value={form.bio} onChange={e => setForm(f => ({ ...f, bio: e.target.value }))} maxLength={500} />
              <p className="text-xs text-gray-400 mt-1">{form.bio.length}/500</p>
            </div>
            <button type="submit" className="btn-primary w-full py-3" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}
