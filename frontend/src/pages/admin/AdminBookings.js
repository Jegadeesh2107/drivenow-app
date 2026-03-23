import React, { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '../../components/shared/DashboardLayout';
import StatusBadge from '../../components/shared/StatusBadge';
import { adminAPI } from '../../utils/api';

const STATUSES = ['all','pending','accepted','completed','cancelled','rejected'];

export default function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [status, setStatus]     = useState('all');
  const [loading, setLoading]   = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = status !== 'all' ? { status } : {};
      const { data } = await adminAPI.getBookings(params);
      setBookings(data.bookings || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [status]);

  useEffect(() => { load(); }, [load]);

  return (
    <DashboardLayout title="All Bookings">
      {/* Status tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-2xl mb-6 overflow-x-auto">
        {STATUSES.map(s => (
          <button key={s} onClick={() => setStatus(s)}
            className={`flex-1 min-w-fit py-2 px-3 rounded-xl text-xs font-semibold capitalize transition-all ${status===s?'bg-white shadow text-orange-600':'text-gray-500 hover:text-gray-700'}`}
          >{s}</button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center h-64 items-center">
          <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="card overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  {['Customer','Driver','Date','Duration','Amount','Purpose','Status'].map(h => (
                    <th key={h} className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {bookings.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-12 text-gray-400">No bookings found</td></tr>
                ) : bookings.map(b => (
                  <tr key={b._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-4">
                      <div>
                        <p className="font-semibold text-gray-900">{b.customer?.name}</p>
                        <p className="text-xs text-gray-400">{b.customer?.email}</p>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-800">{b.driver?.user?.name || '—'}</p>
                    </td>
                    <td className="px-5 py-4 text-gray-600 whitespace-nowrap">
                      {b.bookingDate}<br/>
                      <span className="text-xs text-gray-400">{b.startTime}</span>
                    </td>
                    <td className="px-5 py-4 text-gray-600">{b.duration}h</td>
                    <td className="px-5 py-4 font-semibold text-gray-900">${b.totalAmount}</td>
                    <td className="px-5 py-4 text-gray-600">{b.purpose}</td>
                    <td className="px-5 py-4"><StatusBadge status={b.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {bookings.length > 0 && (
            <div className="px-5 py-3 bg-gray-50 border-t border-gray-100 text-sm text-gray-500">
              Showing {bookings.length} booking{bookings.length !== 1 ? 's' : ''}
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
