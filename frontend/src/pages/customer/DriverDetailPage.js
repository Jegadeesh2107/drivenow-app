import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/shared/DashboardLayout';
import StarRating from '../../components/shared/StarRating';
import { driverAPI, reviewAPI } from '../../utils/api';

const vehicleIcons = { Luxury: '🏎️', SUV: '🚙', Sedan: '🚗', Van: '🚐', Sports: '🏁' };

export default function DriverDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [driver, setDriver]   = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [dRes, rRes] = await Promise.all([
          driverAPI.getById(id),
          reviewAPI.getForDriver(id),
        ]);
        setDriver(dRes.data.driver);
        setReviews(rRes.data.reviews || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) return (
    <DashboardLayout title="Driver Profile">
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
      </div>
    </DashboardLayout>
  );

  if (!driver) return (
    <DashboardLayout title="Driver Profile">
      <div className="text-center py-20 text-gray-400">
        <p className="text-5xl mb-4">😕</p>
        <p className="text-lg font-medium">Driver not found</p>
      </div>
    </DashboardLayout>
  );

  const u = driver.user || {};
  const availableSlots = driver.availability?.filter(s => !s.isBooked) || [];

  return (
    <DashboardLayout title="Driver Profile">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Profile hero */}
        <div className="card">
          <div className="flex flex-col sm:flex-row gap-6">
            <div className="flex-shrink-0">
              <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white font-bold text-4xl shadow-lg shadow-orange-100">
                {u.name?.[0]?.toUpperCase()}
              </div>
              {driver.isAvailableNow && (
                <div className="mt-2 text-center">
                  <span className="inline-flex items-center gap-1.5 text-xs text-green-600 font-semibold bg-green-50 px-3 py-1 rounded-full">
                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" /> Available Now
                  </span>
                </div>
              )}
            </div>
            <div className="flex-1">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="font-display font-bold text-2xl text-gray-900">{u.name}</h2>
                  <p className="text-gray-500 mt-1">📍 {driver.city}{driver.state ? `, ${driver.state}` : ''}</p>
                  <div className="mt-2"><StarRating rating={driver.rating} size="md" /></div>
                  <p className="text-sm text-gray-400 mt-1">{driver.totalRatings} reviews • {driver.completedTrips} trips completed</p>
                </div>
                <div className="text-right">
                  <p className="text-3xl font-display font-bold text-orange-500">${driver.hourlyRate}</p>
                  <p className="text-sm text-gray-400">per hour</p>
                </div>
              </div>
              {driver.bio && <p className="mt-4 text-gray-600 text-sm leading-relaxed">{driver.bio}</p>}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Driver details */}
          <div className="card">
            <h3 className="font-display font-semibold text-gray-900 mb-4">Driver Details</h3>
            <div className="space-y-3">
              {[
                { label: 'Vehicle Type',  value: `${vehicleIcons[driver.vehicleType] || '🚗'} ${driver.vehicleType}` },
                { label: 'Experience',    value: `${driver.experience} year${driver.experience !== 1 ? 's' : ''}` },
                { label: 'License No.',   value: driver.licenseNumber },
                { label: 'Languages',     value: driver.languages?.join(', ') || 'English' },
                { label: 'Approval',      value: driver.approvalStatus === 'approved' ? '✅ Verified' : '⏳ Pending' },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between items-center py-2 border-b border-gray-50 last:border-0">
                  <span className="text-sm text-gray-500">{label}</span>
                  <span className="text-sm font-semibold text-gray-800">{value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Availability */}
          <div className="card">
            <h3 className="font-display font-semibold text-gray-900 mb-4">Available Slots</h3>
            {availableSlots.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-6">No availability set yet</p>
            ) : (
              <div className="space-y-2 max-h-52 overflow-y-auto">
                {availableSlots.map((slot) => (
                  <div key={slot._id} className="flex items-center justify-between p-3 bg-green-50 rounded-xl">
                    <span className="text-sm font-medium text-gray-700">📅 {slot.date}</span>
                    <span className="text-xs text-green-700 font-semibold bg-green-100 px-2.5 py-1 rounded-lg">
                      {slot.startTime} – {slot.endTime}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Reviews */}
        <div className="card">
          <h3 className="font-display font-semibold text-gray-900 mb-4">Reviews ({reviews.length})</h3>
          {reviews.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-6">No reviews yet</p>
          ) : (
            <div className="space-y-4">
              {reviews.map((r) => (
                <div key={r._id} className="border-b border-gray-100 pb-4 last:border-0">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-9 h-9 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 font-bold text-sm">
                      {r.customer?.name?.[0]}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-800">{r.customer?.name}</p>
                      <StarRating rating={r.rating} size="sm" />
                    </div>
                    <span className="ml-auto text-xs text-gray-400">{new Date(r.createdAt).toLocaleDateString()}</span>
                  </div>
                  {r.comment && <p className="text-sm text-gray-600 leading-relaxed pl-12">{r.comment}</p>}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Book CTA */}
        <div className="flex gap-4">
          <button onClick={() => navigate(-1)} className="btn-ghost border border-gray-200">← Back</button>
          <button
            onClick={() => navigate(`/customer/book/${driver._id}`)}
            className="btn-primary flex-1 text-center text-base py-3"
          >
            🚗 Book {u.name?.split(' ')[0]} Now
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
}
