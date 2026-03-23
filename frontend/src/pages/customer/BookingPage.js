import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/shared/DashboardLayout';
import StarRating from '../../components/shared/StarRating';
import { driverAPI, bookingAPI } from '../../utils/api';

const purposes = ['Personal','Corporate','Airport Transfer','Wedding','Tour','Other'];

const tamilNaduLocations = [
  'Chennai Central','Chennai Airport (MAA)','Coimbatore Airport','Madurai Airport',
  'Chennai Egmore','Chennai Tambaram','Coimbatore RS Puram','Madurai Meenakshi Temple',
  'Tiruchirappalli','Salem','Tirunelveli','Tiruppur','Vellore','Erode','Thoothukudi',
  'Thanjavur','Ooty','Kodaikanal','Kanyakumari','Rameswaram','Mahabalipuram',
  'Chidambaram','Kumbakonam','Nagapattinam','Puducherry','Hosur','Krishnagiri',
];

export default function BookingPage() {
  const { driverId } = useParams();
  const navigate = useNavigate();
  const [driver, setDriver]         = useState(null);
  const [loading, setLoading]       = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError]           = useState('');
  const [success, setSuccess]       = useState(false);

  const today = new Date().toISOString().split('T')[0];

  const [bookingDate, setBookingDate]         = useState(today);
  const [startTime, setStartTime]             = useState('09:00');
  const [duration, setDuration]               = useState(2);
  const [pickupLocation, setPickupLocation]   = useState('');
  const [dropLocation, setDropLocation]       = useState('');
  const [purpose, setPurpose]                 = useState('Personal');
  const [specialRequests, setSpecialRequests] = useState('');
  const [customPickup, setCustomPickup]       = useState('');
  const [customDrop, setCustomDrop]           = useState('');
  const [useCustomPickup, setUseCustomPickup] = useState(false);
  const [useCustomDrop, setUseCustomDrop]     = useState(false);

  useEffect(() => {
    driverAPI.getById(driverId)
      .then(r => setDriver(r.data.driver))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [driverId]);

  const finalPickup = useCustomPickup ? customPickup : pickupLocation;
  const finalDrop   = useCustomDrop   ? customDrop   : dropLocation;
  const total       = driver ? (driver.hourlyRate * duration) : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!finalPickup) { setError('Please select or enter a pickup location'); return; }
    setError('');
    setSubmitting(true);
    try {
      const response = await bookingAPI.create({
        driverId,
        pickupLocation: finalPickup,
        dropLocation:   finalDrop,
        bookingDate,
        startTime,
        duration:       parseFloat(duration),
        purpose,
        specialRequests,
      });
      if (response.data.success) {
        setSuccess(true);
        setTimeout(() => navigate('/customer/bookings'), 3000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <DashboardLayout title="Book a Driver">
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
      </div>
    </DashboardLayout>
  );

  if (!driver) return (
    <DashboardLayout title="Book a Driver">
      <div className="text-center py-20 text-gray-400">
        <p className="text-5xl mb-4">Not Found</p>
        <button onClick={() => navigate(-1)} className="mt-4 btn-primary">Go Back</button>
      </div>
    </DashboardLayout>
  );

  return (
    <DashboardLayout title="Book a Driver">
      {success ? (
        <div className="max-w-md mx-auto mt-20 text-center card shadow-xl">
          <div className="text-6xl mb-4">Booked!</div>
          <h2 className="font-display font-bold text-2xl text-gray-900 mb-2">Booking Submitted!</h2>
          <p className="text-gray-500 text-sm mb-4">Request sent to {driver?.user?.name}. They will confirm shortly.</p>
          <div className="bg-orange-50 rounded-xl p-4 mb-4">
            <p className="text-orange-700 font-semibold">Total: Rs.{total}</p>
            <p className="text-orange-600 text-sm">{duration} hr x Rs.{driver?.hourlyRate}/hr</p>
          </div>
          <p className="text-xs text-gray-400">Redirecting to bookings...</p>
        </div>
      ) : (
        <div className="max-w-3xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1">
              <div className="card sticky top-6">
                <h3 className="font-display font-semibold text-gray-900 mb-4">Your Driver</h3>
                <div className="text-center">
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white font-bold text-3xl mx-auto mb-3 shadow-md">
                    {driver.user?.name?.[0]}
                  </div>
                  <h4 className="font-semibold text-gray-900">{driver.user?.name}</h4>
                  <p className="text-sm text-gray-500 mb-1">{driver.vehicleType} - {driver.experience}yr exp</p>
                  <p className="text-sm text-gray-500 mb-2">{driver.city}, {driver.state}</p>
                  <StarRating rating={driver.rating} size="sm" />
                  <div className="mt-4 p-4 bg-orange-50 rounded-xl">
                    <p className="text-sm text-gray-500">Hourly Rate</p>
                    <p className="text-3xl font-display font-bold text-orange-500">Rs.{driver.hourlyRate}</p>
                    <div className="border-t border-orange-100 mt-3 pt-3">
                      <p className="text-sm text-gray-500">Estimated Total</p>
                      <p className="text-2xl font-display font-bold text-gray-900">Rs.{total}</p>
                      <p className="text-xs text-gray-400">for {duration} hr</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-2 card shadow-lg">
              <h3 className="font-display font-semibold text-gray-900 mb-6">Booking Details</h3>

              {error && (
                <div className="mb-5 p-4 bg-red-50 border border-red-100 rounded-xl text-red-600 text-sm">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5" autoComplete="off">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Date</label>
                    <input type="date" className="input-field" min={today} value={bookingDate} onChange={e => setBookingDate(e.target.value)} required />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Start Time</label>
                    <input type="time" className="input-field" value={startTime} onChange={e => setStartTime(e.target.value)} required />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Duration: {duration} hour{duration > 1 ? 's' : ''} (Rs.{total} total)
                  </label>
                  <input type="range" min="1" max="12" step="1" value={duration}
                    onChange={e => setDuration(Number(e.target.value))}
                    className="w-full h-2 bg-orange-200 rounded-full appearance-none cursor-pointer accent-orange-500"
                  />
                  <div className="flex justify-between text-xs text-gray-400 mt-1">
                    <span>1 hr</span><span>6 hrs</span><span>12 hrs</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Pickup Location</label>
                  {!useCustomPickup ? (
                    <div className="flex gap-2">
                      <select className="input-field flex-1" value={pickupLocation} onChange={e => setPickupLocation(e.target.value)}>
                        <option value="">Select pickup location in Tamil Nadu</option>
                        {tamilNaduLocations.map(loc => <option key={loc} value={loc}>{loc}</option>)}
                      </select>
                      <button type="button" onClick={() => setUseCustomPickup(true)} className="text-xs text-orange-500 font-medium px-2 whitespace-nowrap">
                        Type address
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <input className="input-field flex-1" placeholder="Enter full pickup address" value={customPickup}
                        onChange={e => setCustomPickup(e.target.value)} required autoFocus />
                      <button type="button" onClick={() => setUseCustomPickup(false)} className="text-xs text-gray-500 font-medium px-2 whitespace-nowrap">
                        Use list
                      </button>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Drop Location (optional)</label>
                  {!useCustomDrop ? (
                    <div className="flex gap-2">
                      <select className="input-field flex-1" value={dropLocation} onChange={e => setDropLocation(e.target.value)}>
                        <option value="">Select drop location</option>
                        {tamilNaduLocations.map(loc => <option key={loc} value={loc}>{loc}</option>)}
                      </select>
                      <button type="button" onClick={() => setUseCustomDrop(true)} className="text-xs text-orange-500 font-medium px-2 whitespace-nowrap">
                        Type address
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <input className="input-field flex-1" placeholder="Enter destination address" value={customDrop}
                        onChange={e => setCustomDrop(e.target.value)} />
                      <button type="button" onClick={() => setUseCustomDrop(false)} className="text-xs text-gray-500 font-medium px-2 whitespace-nowrap">
                        Use list
                      </button>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Purpose</label>
                  <div className="grid grid-cols-3 gap-2">
                    {purposes.map(p => (
                      <button key={p} type="button" onClick={() => setPurpose(p)}
                        className={`text-xs py-2 px-3 rounded-xl border font-medium transition-all ${
                          purpose === p ? 'border-orange-500 bg-orange-50 text-orange-600' : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                        }`}
                      >{p}</button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Special Requests (optional)</label>
                  <textarea className="input-field resize-none" rows={3}
                    placeholder="Any specific requirements for the driver..."
                    value={specialRequests} onChange={e => setSpecialRequests(e.target.value)} maxLength={300} />
                </div>

                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => navigate(-1)} className="btn-ghost border border-gray-200">Cancel</button>
                  <button type="submit" className="btn-primary flex-1 py-3 text-base" disabled={submitting}>
                    {submitting ? (
                      <span className="flex items-center justify-center gap-2">
                        <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Booking...
                      </span>
                    ) : `Confirm Booking - Rs.${total}`}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
