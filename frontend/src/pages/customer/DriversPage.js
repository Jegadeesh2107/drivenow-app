import React, { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '../../components/shared/DashboardLayout';
import DriverCard from '../../components/shared/DriverCard';
import { driverAPI } from '../../utils/api';

export default function DriversPage() {
  const [drivers, setDrivers]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [filters, setFilters]   = useState({ search: '', vehicleType: '', minRating: '', maxRate: '' });

  const loadDrivers = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.vehicleType) params.vehicleType = filters.vehicleType;
      if (filters.minRating)   params.minRating   = filters.minRating;
      if (filters.maxRate)     params.maxRate      = filters.maxRate;
      if (filters.search)      params.search       = filters.search;
      const { data } = await driverAPI.getAll(params);
      setDrivers(data.drivers || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { loadDrivers(); }, [loadDrivers]);

  const set = (k, v) => setFilters(f => ({ ...f, [k]: v }));

  return (
    <DashboardLayout title="Find Drivers">
      {/* Filter bar */}
      <div className="card mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <input
            className="input-field"
            placeholder="🔍  Search by name..."
            value={filters.search}
            onChange={e => set('search', e.target.value)}
          />
          <select className="input-field" value={filters.vehicleType} onChange={e => set('vehicleType', e.target.value)}>
            <option value="">All vehicle types</option>
            {['Sedan','SUV','Luxury','Van','Sports'].map(v => <option key={v}>{v}</option>)}
          </select>
          <select className="input-field" value={filters.minRating} onChange={e => set('minRating', e.target.value)}>
            <option value="">Any rating</option>
            <option value="4">4★ & above</option>
            <option value="4.5">4.5★ & above</option>
          </select>
          <select className="input-field" value={filters.maxRate} onChange={e => set('maxRate', e.target.value)}>
            <option value="">Any price</option>
            <option value="15">Up to $15/hr</option>
            <option value="20">Up to $20/hr</option>
            <option value="30">Up to $30/hr</option>
          </select>
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : drivers.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-5xl mb-4">🔍</p>
          <p className="text-lg font-medium">No drivers found</p>
          <p className="text-sm mt-2">Try adjusting your filters</p>
        </div>
      ) : (
        <>
          <p className="text-sm text-gray-500 mb-4 font-medium">{drivers.length} driver{drivers.length !== 1 ? 's' : ''} available</p>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {drivers.map(driver => <DriverCard key={driver._id} driver={driver} />)}
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
