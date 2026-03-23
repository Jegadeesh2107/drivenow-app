// AdminUsers.js
import React, { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '../../components/shared/DashboardLayout';
import { adminAPI } from '../../utils/api';

export default function AdminUsers() {
  const [users, setUsers]   = useState([]);
  const [search, setSearch] = useState('');
  const [role, setRole]     = useState('');
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (role)   params.role   = role;
      const { data } = await adminAPI.getUsers(params);
      setUsers(data.users || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [search, role]);

  useEffect(() => { const t = setTimeout(load, 300); return () => clearTimeout(t); }, [load]);

  const toggleUser = async (id) => {
    setTogglingId(id);
    try {
      await adminAPI.toggleUser(id);
      load();
    } catch (e) { alert('Failed to update user'); }
    finally { setTogglingId(null); }
  };

  return (
    <DashboardLayout title="Manage Users">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <input className="input-field flex-1" placeholder="🔍 Search by name or email..." value={search} onChange={e => setSearch(e.target.value)} />
        <select className="input-field w-full sm:w-48" value={role} onChange={e => setRole(e.target.value)}>
          <option value="">All roles</option>
          <option value="customer">Customer</option>
          <option value="driver">Driver</option>
        </select>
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
                  {['User','Email','Phone','Role','Status','Joined','Action'].map(h => (
                    <th key={h} className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {users.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-12 text-gray-400">No users found</td></tr>
                ) : users.map(u => (
                  <tr key={u._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold text-sm ${u.role==='driver'?'bg-blue-500':'bg-purple-500'}`}>
                          {u.name?.[0]}
                        </div>
                        <span className="font-semibold text-gray-900">{u.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-gray-600">{u.email}</td>
                    <td className="px-5 py-4 text-gray-600">{u.phone}</td>
                    <td className="px-5 py-4">
                      <span className={`badge ${u.role==='driver'?'bg-blue-100 text-blue-700':'bg-purple-100 text-purple-700'}`}>{u.role}</span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`badge ${u.isActive?'bg-green-100 text-green-700':'bg-red-100 text-red-600'}`}>
                        {u.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-gray-500">{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td className="px-5 py-4">
                      <button
                        onClick={() => toggleUser(u._id)}
                        disabled={togglingId === u._id}
                        className={`text-xs px-3 py-1.5 rounded-lg font-semibold transition-colors ${
                          u.isActive ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-green-50 text-green-700 hover:bg-green-100'
                        }`}
                      >
                        {togglingId===u._id ? '...' : u.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
