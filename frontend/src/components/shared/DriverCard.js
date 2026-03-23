import React from 'react';
import { useNavigate } from 'react-router-dom';
import StarRating from './StarRating';

const vehicleIcons = { Luxury: 'Luxury', SUV: 'SUV', Sedan: 'Sedan', Van: 'Van', Sports: 'Sports' };

export default function DriverCard({ driver, onBook }) {
  const navigate = useNavigate();
  const user = driver.user || {};

  return (
    <div className="card hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 group">
      <div className="flex items-start gap-4 mb-4">
        <div className="relative">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white font-bold text-xl shadow-md shadow-orange-100">
            {user.name?.[0]?.toUpperCase() || 'D'}
          </div>
          {driver.isAvailableNow && (
            <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-400 border-2 border-white rounded-full" title="Available Now" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-display font-semibold text-gray-900 truncate">{user.name}</h3>
          <p className="text-sm text-gray-500">{driver.city}{driver.state ? `, ${driver.state}` : ''}</p>
          <StarRating rating={driver.rating} size="sm" />
        </div>
        <div className="text-right flex-shrink-0">
          <p className="text-2xl font-bold text-orange-500">Rs.{driver.hourlyRate}</p>
          <p className="text-xs text-gray-400">per hour</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-4">
        {[
          { label: 'Vehicle',    value: driver.vehicleType },
          { label: 'Experience', value: `${driver.experience}yr` },
          { label: 'Trips',      value: `${driver.completedTrips} done` },
        ].map(({ label, value }) => (
          <div key={label} className="bg-gray-50 rounded-xl p-2.5 text-center">
            <p className="text-xs text-gray-400 mb-0.5">{label}</p>
            <p className="text-xs font-semibold text-gray-700">{value}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-1.5 mb-4">
        {driver.languages?.map((lang) => (
          <span key={lang} className="text-xs bg-blue-50 text-blue-600 px-2.5 py-0.5 rounded-full font-medium">
            {lang}
          </span>
        ))}
      </div>

      <div className="flex gap-2">
        <button onClick={() => navigate(`/customer/drivers/${driver._id}`)} className="flex-1 btn-secondary text-sm py-2">
          View Profile
        </button>
        <button onClick={() => onBook ? onBook(driver) : navigate(`/customer/book/${driver._id}`)} className="flex-1 btn-primary text-sm py-2">
          Book Now
        </button>
      </div>
    </div>
  );
}
