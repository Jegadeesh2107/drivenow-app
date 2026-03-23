import React from 'react';
import { Link } from 'react-router-dom';

export default function LandingPage() {
  const features = [
    { icon: '🔒', title: 'Verified Drivers', desc: 'All drivers are background-checked and professionally licensed.' },
    { icon: '⚡', title: 'Instant Booking',  desc: 'Book a driver in minutes. Real-time availability updates.' },
    { icon: '⭐', title: 'Rated & Reviewed', desc: 'Read genuine reviews and ratings from real customers.' },
    { icon: '🛡️', title: 'Safe & Insured',  desc: 'Every trip is covered with our comprehensive insurance policy.' },
  ];

  const stats = [
    { value: '10,000+', label: 'Happy Customers' },
    { value: '500+',    label: 'Pro Drivers' },
    { value: '50,000+', label: 'Trips Completed' },
    { value: '4.9★',    label: 'Average Rating' },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <nav className="fixed top-0 w-full bg-white/80 backdrop-blur-md border-b border-gray-100 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-gradient-to-br from-orange-400 to-orange-600 rounded-xl flex items-center justify-center shadow-md">
              <span className="text-white text-lg">🚗</span>
            </div>
            <span className="font-display font-bold text-xl text-gray-900">Drive<span className="text-orange-500">Now</span></span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login"    className="btn-ghost text-sm">Sign In</Link>
            <Link to="/register" className="btn-primary text-sm">Get Started</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-28 pb-20 px-6 bg-gradient-to-br from-orange-50 via-white to-amber-50">
        <div className="max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-orange-100 text-orange-700 text-sm font-semibold px-4 py-2 rounded-full mb-6">
            <span className="w-2 h-2 bg-orange-500 rounded-full animate-pulse" />
            Now available in 50+ cities
          </div>
          <h1 className="font-display font-bold text-5xl md:text-7xl text-gray-900 leading-tight mb-6">
            Your Personal Driver,<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-amber-500">On Demand</span>
          </h1>
          <p className="text-xl text-gray-500 max-w-2xl mx-auto mb-10 leading-relaxed">
            Book a professional driver for any occasion — corporate events, airport transfers, weddings, or daily commutes. Safe, reliable, and always on time.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="btn-primary text-base px-8 py-3.5">Book a Driver Now →</Link>
            <Link to="/register?role=driver" className="btn-secondary text-base px-8 py-3.5">Become a Driver</Link>
          </div>
        </div>

        {/* Hero visual */}
        <div className="max-w-4xl mx-auto mt-16 grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { emoji: '🏢', title: 'Corporate Travel',  sub: 'Executive class service' },
            { emoji: '✈️', title: 'Airport Transfers', sub: 'Always on time, always ready' },
            { emoji: '💒', title: 'Special Events',    sub: 'Weddings, galas & more' },
          ].map((c) => (
            <div key={c.title} className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 text-center hover:shadow-xl hover:-translate-y-1 transition-all">
              <div className="text-4xl mb-3">{c.emoji}</div>
              <h3 className="font-display font-semibold text-gray-900 mb-1">{c.title}</h3>
              <p className="text-sm text-gray-500">{c.sub}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 bg-gradient-to-r from-orange-500 to-amber-500">
        <div className="max-w-5xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {stats.map(({ value, label }) => (
            <div key={label}>
              <p className="font-display font-bold text-4xl text-white mb-1">{value}</p>
              <p className="text-orange-100 text-sm font-medium">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="font-display font-bold text-4xl text-gray-900 mb-4">Why DriveNow?</h2>
            <p className="text-gray-500 text-lg">Professional service, every single time.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map(({ icon, title, desc }) => (
              <div key={title} className="card text-center hover:shadow-lg hover:-translate-y-1 transition-all">
                <div className="text-4xl mb-4">{icon}</div>
                <h3 className="font-display font-semibold text-gray-900 mb-2">{title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-6 bg-gray-50">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="font-display font-bold text-4xl text-gray-900 mb-4">How It Works</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Create Account', desc: 'Sign up as a customer in under 2 minutes.' },
              { step: '02', title: 'Find Your Driver', desc: 'Browse verified drivers and check their availability.' },
              { step: '03', title: 'Book & Ride',     desc: 'Confirm your booking and enjoy your trip.' },
            ].map(({ step, title, desc }) => (
              <div key={step} className="text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-orange-400 to-orange-600 rounded-2xl flex items-center justify-center text-white font-display font-bold text-xl mx-auto mb-4 shadow-lg shadow-orange-200">
                  {step}
                </div>
                <h3 className="font-display font-semibold text-gray-900 text-lg mb-2">{title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6 text-center">
        <h2 className="font-display font-bold text-4xl text-gray-900 mb-6">Ready to Ride?</h2>
        <p className="text-gray-500 text-lg mb-8">Join thousands of satisfied customers today.</p>
        <Link to="/register" className="btn-primary text-base px-10 py-4 inline-block">
          Get Started for Free →
        </Link>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 bg-gray-900 text-gray-400 text-center text-sm">
        <p>© 2024 DriveNow. All rights reserved. | Built with ❤️ for safe travel</p>
      </footer>
    </div>
  );
}
