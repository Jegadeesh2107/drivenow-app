import React, { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '../../components/shared/DashboardLayout';
import StatusBadge from '../../components/shared/StatusBadge';
import StarRating from '../../components/shared/StarRating';
import { bookingAPI, reviewAPI } from '../../utils/api';

const TABS = ['all','pending','accepted','completed','cancelled'];

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [tab, setTab]           = useState('all');
  const [loading, setLoading]   = useState(true);
  const [cancellingId, setCancellingId] = useState(null);
  const [reviewModal, setReviewModal]   = useState(null); // booking object
  const [reviewForm, setReviewForm]     = useState({ rating: 5, comment: '' });
  const [reviewLoading, setReviewLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = tab !== 'all' ? { status: tab } : {};
      const { data } = await bookingAPI.getMyList(params);
      setBookings(data.bookings || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [tab]);

  useEffect(() => { load(); }, [load]);

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this booking?')) return;
    setCancellingId(id);
    try {
      await bookingAPI.cancel(id, { reason: 'Cancelled by customer' });
      load();
    } catch (e) { alert(e.response?.data?.message || 'Failed to cancel'); }
    finally { setCancellingId(null); }
  };

  const handleReview = async () => {
    setReviewLoading(true);
    try {
      await reviewAPI.create({ bookingId: reviewModal._id, ...reviewForm });
      setReviewModal(null);
      load();
    } catch (e) { alert(e.response?.data?.message || 'Failed to submit review'); }
    finally { setReviewLoading(false); }
  };

  return (
    <DashboardLayout title="My Bookings">
      {/* Tab bar */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-2xl mb-6 overflow-x-auto">
        {TABS.map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 min-w-fit py-2 px-4 rounded-xl text-sm font-semibold capitalize transition-all ${
              tab === t ? 'bg-white shadow text-orange-600' : 'text-gray-500 hover:text-gray-700'
            }`}
          >{t}</button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : bookings.length === 0 ? (
        <div className="text-center py-20 text-gray-400 card">
          <p className="text-5xl mb-4">📋</p>
          <p className="text-lg font-medium">No {tab !== 'all' ? tab : ''} bookings found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map(b => {
            const driver = b.driver?.user || {};
            return (
              <div key={b._id} className="card hover:shadow-md transition-shadow">
                <div className="flex flex-col sm:flex-row gap-4">
                  {/* Driver avatar */}
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white font-bold text-xl flex-shrink-0 shadow-md shadow-orange-100">
                    {driver.name?.[0] || 'D'}
                  </div>

                  {/* Booking info */}
                  <div className="flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h3 className="font-display font-semibold text-gray-900">{driver.name || 'Driver'}</h3>
                        <p className="text-sm text-gray-500">{b.purpose} • {b.bookingDate} • {b.startTime}</p>
                      </div>
                      <StatusBadge status={b.status} />
                    </div>

                    <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {[
                        { label: 'Duration',   value: `${b.duration}h` },
                        { label: 'Total',      value: `Rs.${b.totalAmount}` },
                        { label: 'Pickup',     value: b.pickupLocation },
                        { label: 'Vehicle',    value: b.driver?.vehicleType || '—' },
                      ].map(({ label, value }) => (
                        <div key={label} className="bg-gray-50 rounded-xl p-2.5">
                          <p className="text-xs text-gray-400">{label}</p>
                          <p className="text-xs font-semibold text-gray-700 truncate">{value}</p>
                        </div>
                      ))}
                    </div>

                    {/* Actions */}
                    <div className="mt-4 flex flex-wrap gap-2">
                      {['pending','accepted'].includes(b.status) && (
                        <button
                          onClick={() => handleCancel(b._id)}
                          disabled={cancellingId === b._id}
                          className="btn-danger text-xs py-1.5 px-4"
                        >
                          {cancellingId === b._id ? 'Cancelling...' : '✕ Cancel'}
                        </button>
                      )}
                      {b.status === 'completed' && !b.isReviewed && (
                        <button
                          onClick={() => { setReviewModal(b); setReviewForm({ rating: 5, comment: '' }); }}
                          className="btn-primary text-xs py-1.5 px-4"
                        >
                          ⭐ Leave Review
                        </button>
                      )}
                      {b.status === 'completed' && b.isReviewed && (
                        <span className="text-xs text-green-600 font-medium bg-green-50 px-3 py-1.5 rounded-lg">✓ Reviewed</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Review modal */}
      {reviewModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h3 className="font-display font-bold text-xl text-gray-900 mb-2">Rate Your Driver</h3>
            <p className="text-sm text-gray-500 mb-5">How was your trip with {reviewModal.driver?.user?.name}?</p>

            <div className="mb-5 text-center">
              <p className="text-sm font-medium text-gray-700 mb-3">Overall Rating</p>
              <StarRating
                rating={reviewForm.rating}
                size="lg"
                interactive
                onChange={r => setReviewForm(f => ({ ...f, rating: r }))}
              />
            </div>

            <div className="mb-5">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Your Review</label>
              <textarea
                className="input-field resize-none"
                rows={3}
                placeholder="Share your experience..."
                value={reviewForm.comment}
                onChange={e => setReviewForm(f => ({ ...f, comment: e.target.value }))}
              />
            </div>

            <div className="flex gap-3">
              <button onClick={() => setReviewModal(null)} className="btn-ghost flex-1 border border-gray-200">Cancel</button>
              <button onClick={handleReview} className="btn-primary flex-1" disabled={reviewLoading}>
                {reviewLoading ? 'Submitting...' : 'Submit Review'}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
