import React, { useState } from 'react';
import DashboardLayout from '../../components/shared/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../utils/api';

export default function CustomerProfile() {
  const { user, updateUser } = useAuth();
  const [form, setForm]       = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [pwForm, setPwForm]   = useState({ currentPassword: '', newPassword: '', confirmNew: '' });
  const [saving, setSaving]   = useState(false);
  const [pwSaving, setPwSaving] = useState(false);
  const [msg, setMsg]         = useState('');
  const [pwMsg, setPwMsg]     = useState('');

  const handleProfile = async (e) => {
    e.preventDefault();
    setSaving(true); setMsg('');
    try {
      const { data } = await authAPI.updateProfile(form);
      updateUser(data.user);
      setMsg('✅ Profile updated successfully!');
    } catch (err) {
      setMsg('❌ ' + (err.response?.data?.message || 'Update failed'));
    } finally { setSaving(false); }
  };

  const handlePassword = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmNew) { setPwMsg('❌ Passwords do not match'); return; }
    setPwSaving(true); setPwMsg('');
    try {
      await authAPI.changePassword({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      setPwMsg('✅ Password changed successfully!');
      setPwForm({ currentPassword: '', newPassword: '', confirmNew: '' });
    } catch (err) {
      setPwMsg('❌ ' + (err.response?.data?.message || 'Failed to change password'));
    } finally { setPwSaving(false); }
  };

  return (
    <DashboardLayout title="My Profile">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Avatar */}
        <div className="card text-center">
          <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white font-bold text-4xl mx-auto mb-4 shadow-lg shadow-orange-100">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <h2 className="font-display font-bold text-xl text-gray-900">{user?.name}</h2>
          <p className="text-gray-500 text-sm">{user?.email}</p>
          <span className="mt-2 inline-block badge bg-orange-100 text-orange-700">Customer</span>
        </div>

        {/* Edit profile */}
        <div className="card">
          <h3 className="font-display font-semibold text-gray-900 mb-5">Edit Profile</h3>
          {msg && (
            <div className={`mb-4 p-3 rounded-xl text-sm ${msg.startsWith('✅') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'}`}>
              {msg}
            </div>
          )}
          <form onSubmit={handleProfile} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name</label>
              <input className="input-field" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Phone</label>
              <input className="input-field" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} required />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Email</label>
              <input className="input-field bg-gray-50 cursor-not-allowed" value={user?.email} disabled />
              <p className="text-xs text-gray-400 mt-1">Email cannot be changed</p>
            </div>
            <button type="submit" className="btn-primary w-full py-3" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>

        {/* Change password */}
        <div className="card">
          <h3 className="font-display font-semibold text-gray-900 mb-5">Change Password</h3>
          {pwMsg && (
            <div className={`mb-4 p-3 rounded-xl text-sm ${pwMsg.startsWith('✅') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'}`}>
              {pwMsg}
            </div>
          )}
          <form onSubmit={handlePassword} className="space-y-4">
            {[
              { label: 'Current Password', name: 'currentPassword' },
              { label: 'New Password', name: 'newPassword' },
              { label: 'Confirm New Password', name: 'confirmNew' },
            ].map(({ label, name }) => (
              <div key={name}>
                <label className="block text-sm font-semibold text-gray-700 mb-2">{label}</label>
                <input
                  type="password"
                  className="input-field"
                  placeholder="••••••••"
                  value={pwForm[name]}
                  onChange={e => setPwForm(f => ({ ...f, [name]: e.target.value }))}
                  required
                />
              </div>
            ))}
            <button type="submit" className="btn-secondary w-full py-3" disabled={pwSaving}>
              {pwSaving ? 'Changing...' : 'Change Password'}
            </button>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}
