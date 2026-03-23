import React, { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '../../components/shared/DashboardLayout';
import StarRating from '../../components/shared/StarRating';
import { adminAPI } from '../../utils/api';

export default function AdminDrivers() {
  const [drivers, setDrivers]   = useState([]);
  const [filter, setFilter]     = useState('pending');
  const [search, setSearch]     = useState('');
  const [loading, setLoading]   = useState(true);
  const [actionId, setActionId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filter) params.approvalStatus = filter;
      if (search) params.search = search;
      const { data } = await adminAPI.getDrivers(params);
      setDrivers(data.drivers || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [filter, search]);

  useEffect(() => { const t = setTimeout(load, 300); return () => clearTimeout(t); }, [load]);

  const handleApprove = async (id, action) => {
    setActionId(id);
    try {
      await adminAPI.approveDriver(id, { action });
      load();
    } catch (e) { alert('Action failed'); }
    finally { setActionId(null); }
  };

  const TABS = ['pending','approved','rejected'];

  return (
    <DashboardLayout title="Manage Drivers">
      {/* Tabs + Search */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="flex bg-gray-100 p-1 rounded-2xl gap-1">
          {TABS.map(t => (
            <button key={t} onClick={() => setFilter(t)}
              className={`px-5 py-2 rounded-xl text-sm font-semibold capitalize transition-all ${filter===t?'bg-white shadow text-orange-600':'text-gray-500 hover:text-gray-700'}`}
            >{t}</button>
          ))}
        </div>
        <input className="input-field flex-1" placeholder="🔍 Search drivers..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {loading ? (
        <div className="flex justify-center h-64 items-center">
          <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : drivers.length === 0 ? (
        <div className="text-center py-20 text-gray-400 card">
          <p className="text-5xl mb-4">🚗</p>
          <p className="font-medium">No {filter} drivers found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {drivers.map(d => (
            <div key={d._id} className="card hover:shadow-md transition-shadow">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-400 to-blue-700 flex items-center justify-center text-white font-bold text-xl shadow-md flex-shrink-0">
                  {d.user?.name?.[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-display font-semibold text-gray-900">{d.user?.name}</h3>
                      <p className="text-sm text-gray-500">{d.user?.email}</p>
                    </div>
                    <span className={`badge ${
                      d.approvalStatus==='approved' ? 'bg-green-100 text-green-700' :
                      d.approvalStatus==='rejected' ? 'bg-red-100 text-red-700' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>{d.approvalStatus}</span>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                    {[
                      { label: 'License',    value: d.licenseNumber },
                      { label: 'Vehicle',    value: d.vehicleType },
                      { label: 'Experience', value: `${d.experience} years` },
                      { label: 'Rate',       value: `$${d.hourlyRate}/hr` },
                    ].map(({ label, value }) => (
                      <div key={label} className="bg-gray-50 rounded-lg p-2">
                        <p className="text-gray-400">{label}</p>
                        <p className="font-semibold text-gray-700">{value}</p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-2">
                    <StarRating rating={d.rating} size="sm" />
                    <p className="text-xs text-gray-400 mt-0.5">{d.totalRatings} reviews • {d.completedTrips} trips</p>
                  </div>

                  {d.bio && <p className="text-xs text-gray-500 mt-2 line-clamp-2">{d.bio}</p>}

                  {/* Action buttons */}
                  {d.approvalStatus === 'pending' && (
                    <div className="mt-3 flex gap-2">
                      <button
                        onClick={() => handleApprove(d._id, 'reject')}
                        disabled={actionId === d._id}
                        className="btn-danger text-xs py-1.5 px-3 flex-1"
                      >{actionId===d._id?'...':'✕ Reject'}</button>
                      <button
                        onClick={() => handleApprove(d._id, 'approve')}
                        disabled={actionId === d._id}
                        className="text-xs bg-green-500 hover:bg-green-600 text-white font-semibold px-4 py-1.5 rounded-xl transition-colors flex-1"
                      >{actionId===d._id?'...':'✓ Approve'}</button>
                    </div>
                  )}
                  {d.approvalStatus === 'approved' && (
                    <button
                      onClick={() => handleApprove(d._id, 'reject')}
                      disabled={actionId === d._id}
                      className="mt-3 text-xs bg-red-50 text-red-600 hover:bg-red-100 px-4 py-1.5 rounded-xl font-semibold transition-colors"
                    >{actionId===d._id?'...':'Revoke Approval'}</button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
