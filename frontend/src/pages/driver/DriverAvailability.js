import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/shared/DashboardLayout';
import { driverAPI } from '../../utils/api';

export default function DriverAvailability() {
  const [driver, setDriver] = useState(null);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding]   = useState(false);
  const [form, setForm]       = useState({ date: '', startTime: '08:00', endTime: '17:00' });
  const [msg, setMsg]         = useState('');

  const today = new Date().toISOString().split('T')[0];

  const load = async () => {
    try {
      const { data } = await driverAPI.getMyProfile();
      setDriver(data.driver);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setAdding(true); setMsg('');
    try {
      await driverAPI.addAvailability(form);
      setMsg('✅ Slot added successfully!');
      setForm(f => ({ ...f, date: '' }));
      load();
    } catch (err) {
      setMsg('❌ ' + (err.response?.data?.message || 'Failed to add slot'));
    } finally { setAdding(false); }
  };

  const handleRemove = async (slotId) => {
    if (!window.confirm('Remove this availability slot?')) return;
    try {
      await driverAPI.removeAvailability(slotId);
      load();
    } catch (e) { alert('Failed to remove'); }
  };

  const slots = driver?.availability || [];
  const upcoming = slots.filter(s => s.date >= today).sort((a,b) => a.date.localeCompare(b.date));
  const past      = slots.filter(s => s.date < today).sort((a,b) => b.date.localeCompare(a.date));

  return (
    <DashboardLayout title="Manage Availability">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Add slot form */}
        <div className="card">
          <h3 className="font-display font-semibold text-gray-900 mb-5">Add Availability Slot</h3>
          {msg && (
            <div className={`mb-4 p-3 rounded-xl text-sm ${msg.startsWith('✅') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'}`}>{msg}</div>
          )}
          <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">📅 Date</label>
              <input
                type="date"
                className="input-field"
                min={today}
                value={form.date}
                onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">⏰ Start Time</label>
              <input type="time" className="input-field" value={form.startTime} onChange={e => setForm(f => ({ ...f, startTime: e.target.value }))} required />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">⏰ End Time</label>
              <input type="time" className="input-field" value={form.endTime} onChange={e => setForm(f => ({ ...f, endTime: e.target.value }))} required />
            </div>
            <div className="sm:col-span-3">
              <button type="submit" className="btn-primary w-full py-3" disabled={adding}>
                {adding ? 'Adding...' : '+ Add Availability Slot'}
              </button>
            </div>
          </form>
        </div>

        {/* Quick presets */}
        <div className="card">
          <h3 className="font-display font-semibold text-gray-900 mb-3">Quick Presets</h3>
          <div className="flex flex-wrap gap-2">
            {[
              { label: 'Morning Shift',   start: '06:00', end: '14:00' },
              { label: 'Afternoon Shift', start: '12:00', end: '20:00' },
              { label: 'Evening Shift',   start: '16:00', end: '00:00' },
              { label: 'Full Day',        start: '08:00', end: '20:00' },
            ].map(({ label, start, end }) => (
              <button
                key={label}
                onClick={() => setForm(f => ({ ...f, startTime: start, endTime: end }))}
                className="text-sm px-4 py-2 bg-blue-50 text-blue-700 rounded-xl hover:bg-blue-100 transition-colors font-medium"
              >{label}</button>
            ))}
          </div>
        </div>

        {/* Upcoming slots */}
        <div className="card">
          <h3 className="font-display font-semibold text-gray-900 mb-4">Upcoming Slots ({upcoming.length})</h3>
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="w-8 h-8 border-3 border-orange-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : upcoming.length === 0 ? (
            <p className="text-center text-gray-400 text-sm py-6">No upcoming availability set.<br />Add slots above to receive bookings.</p>
          ) : (
            <div className="space-y-2">
              {upcoming.map(slot => (
                <div key={slot._id} className={`flex items-center justify-between p-4 rounded-xl border ${slot.isBooked ? 'bg-red-50 border-red-100' : 'bg-green-50 border-green-100'}`}>
                  <div className="flex items-center gap-3">
                    <div className={`w-2.5 h-2.5 rounded-full ${slot.isBooked ? 'bg-red-400' : 'bg-green-400'}`} />
                    <div>
                      <p className="font-semibold text-sm text-gray-900">📅 {slot.date}</p>
                      <p className="text-xs text-gray-500">{slot.startTime} – {slot.endTime}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-lg ${slot.isBooked ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                      {slot.isBooked ? 'Booked' : 'Available'}
                    </span>
                    {!slot.isBooked && (
                      <button onClick={() => handleRemove(slot._id)} className="text-red-400 hover:text-red-600 text-lg transition-colors" title="Remove slot">✕</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Past slots */}
        {past.length > 0 && (
          <div className="card opacity-75">
            <h3 className="font-display font-semibold text-gray-500 mb-4 text-sm">Past Slots ({past.length})</h3>
            <div className="space-y-2">
              {past.slice(0,5).map(slot => (
                <div key={slot._id} className="flex items-center justify-between p-3 rounded-xl bg-gray-50">
                  <p className="text-sm text-gray-500">{slot.date} • {slot.startTime} – {slot.endTime}</p>
                  <span className="text-xs text-gray-400">{slot.isBooked ? 'Was booked' : 'Not booked'}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
