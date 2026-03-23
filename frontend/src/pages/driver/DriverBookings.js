// DriverBookings.js
import React, { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '../../components/shared/DashboardLayout';
import StatusBadge from '../../components/shared/StatusBadge';
import { driverAPI } from '../../utils/api';

export function DriverBookings() {
  const [bookings, setBookings] = useState([]);
  const [tab, setTab]           = useState('pending');
  const [loading, setLoading]   = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await driverAPI.getMyBookings();
      setBookings(data.bookings || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const respond = async (id, action, note) => {
    try {
      await driverAPI.respondToBooking(id, { action, note });
      load();
    } catch (e) { alert(e.response?.data?.message || 'Failed'); }
  };

  const complete = async (id) => {
    if (!window.confirm('Mark this booking as completed?')) return;
    try {
      await driverAPI.completeBooking(id);
      load();
    } catch (e) { alert(e.response?.data?.message || 'Failed'); }
  };

  const TABS = ['pending','accepted','completed','rejected','cancelled'];
  const filtered = tab === 'all' ? bookings : bookings.filter(b => b.status === tab);

  return (
    <DashboardLayout title="My Bookings">
      <div className="flex gap-1 bg-gray-100 p-1 rounded-2xl mb-6 overflow-x-auto">
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`flex-1 min-w-fit py-2 px-3 rounded-xl text-xs font-semibold capitalize transition-all ${tab===t?'bg-white shadow text-orange-600':'text-gray-500 hover:text-gray-700'}`}
          >{t} ({bookings.filter(b=>b.status===t).length})</button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-gray-400 card">
          <p className="text-5xl mb-4">📭</p>
          <p className="font-medium">No {tab} bookings</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(b => (
            <div key={b._id} className="card hover:shadow-md transition-shadow">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-bold text-xl flex-shrink-0 shadow">
                  {b.customer?.name?.[0]}
                </div>
                <div className="flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-gray-900">{b.customer?.name}</h3>
                      <p className="text-sm text-gray-500">{b.customer?.phone} • {b.customer?.email}</p>
                    </div>
                    <StatusBadge status={b.status} />
                  </div>
                  <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      { label:'Date',     value: b.bookingDate },
                      { label:'Time',     value: `${b.startTime} (${b.duration}h)` },
                      { label:'Purpose',  value: b.purpose },
                      { label:'Earnings', value: `Rs.${b.totalAmount}` },
                    ].map(({label,value}) => (
                      <div key={label} className="bg-gray-50 rounded-xl p-2.5">
                        <p className="text-xs text-gray-400">{label}</p>
                        <p className="text-xs font-semibold text-gray-700">{value}</p>
                      </div>
                    ))}
                  </div>
                  <p className="text-sm text-gray-600 mt-2">📍 {b.pickupLocation}</p>
                  {b.specialRequests && <p className="text-sm text-gray-500 mt-1 italic">"{b.specialRequests}"</p>}

                  {/* Actions */}
                  <div className="mt-3 flex gap-2 flex-wrap">
                    {b.status === 'pending' && (
                      <>
                        <button onClick={() => respond(b._id,'reject')} className="btn-danger text-xs py-1.5 px-3">✕ Reject</button>
                        <button onClick={() => respond(b._id,'accept')} className="text-xs bg-green-500 hover:bg-green-600 text-white font-semibold px-4 py-1.5 rounded-xl transition-colors">✓ Accept</button>
                      </>
                    )}
                    {b.status === 'accepted' && (
                      <button onClick={() => complete(b._id)} className="text-xs bg-purple-500 hover:bg-purple-600 text-white font-semibold px-4 py-1.5 rounded-xl transition-colors">✓ Mark Completed</button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}

export default DriverBookings;
