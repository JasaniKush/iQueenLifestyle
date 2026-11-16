'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { CheckCircle, ShieldCheck, Clock, ArrowRight, Lock, Globe } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const { loginAs } = useAuth();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    companyName: '',
    businessType: 'Wholesaler' as any,
    country: '',
    website: '',
    yearsInBusiness: '3',
    expectedOrderVolume: '1,000 - 5,000 units',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [registeredEmail, setRegisteredEmail] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (res.ok) {
        setRegisteredEmail(formData.email);
        // Automatically switch auth context to this pending user
        await loginAs(formData.email);
      } else {
        setError(data.error || 'Failed to submit registration');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] py-12 px-4 sm:px-6 lg:px-8 bg-champagne-50/30 flex items-center justify-center">
      <div className="max-w-2xl w-full bg-white p-8 sm:p-10 rounded-xl border border-charcoal-200 shadow-luxury">
        {registeredEmail ? (
          <div className="text-center py-8 space-y-5">
            <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto">
              <Clock className="w-10 h-10" />
            </div>

            <div className="space-y-1">
              <span className="text-[10px] uppercase tracking-widest2 text-amber-700 font-bold">
                Application Received • Status: Pending Verification
              </span>
              <h2 className="font-serif text-3xl font-bold text-charcoal-900">
                Registration Submitted Successfully
              </h2>
            </div>

            <div className="p-4 bg-champagne-50 rounded-lg border border-gold-200 text-left text-xs text-charcoal-700 space-y-2 max-w-lg mx-auto">
              <div className="flex items-center gap-2 font-semibold text-charcoal-900">
                <ShieldCheck className="w-4 h-4 text-gold-600" />
                Wholesale Security Protocol:
              </div>
              <p>
                In accordance with international export trade standards, all new wholesale accounts remain in <strong>Pending</strong> status until verified by our trade compliance team.
              </p>
              <p>
                Your registration for <strong>{formData.companyName}</strong> has been assigned to our export desk. We will verify your company credentials and activate full digital catalogue access within 24 business hours.
              </p>
            </div>

            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href="/buyer/pending"
                className="w-full sm:w-auto px-6 py-2.5 bg-charcoal-900 text-white rounded text-xs font-semibold uppercase tracking-wider hover:bg-charcoal-800 transition"
              >
                View Account Pending Status
              </Link>
              <Link
                href="/catalogue"
                className="w-full sm:w-auto px-6 py-2.5 bg-champagne-100 text-charcoal-900 border border-gold-300 rounded text-xs font-semibold uppercase tracking-wider hover:bg-gold-500 hover:text-white transition"
              >
                Explore Public Teasers
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <Link href="/" className="inline-block font-serif text-3xl font-bold tracking-widest text-charcoal-900">
                iQUEEN <span className="text-gold-600">LIFESTYLE</span>
              </Link>
              <h1 className="text-2xl font-bold text-charcoal-900 pt-1">
                Wholesale Buyer Application
              </h1>
              <p className="text-xs text-charcoal-500 max-w-md mx-auto">
                Apply for authorized wholesale buyer credentials to unlock our full international Western wear catalogue, grading tables, and direct FOB quotation system.
              </p>
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 text-xs text-red-700 rounded">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                    Contact Person Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    placeholder="e.g. Jessica Sterling"
                    className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                    Official Business Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="jessica@sterlingboutiques.co.uk"
                    className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                    Company / Retail Brand Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.companyName}
                    onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                    placeholder="e.g. Sterling Boutiques Group"
                    className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                    Phone / WhatsApp Number (with Country Code) *
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+44 20 7946 0912"
                    className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                    Business Model / Type *
                  </label>
                  <select
                    value={formData.businessType}
                    onChange={(e) => setFormData({ ...formData, businessType: e.target.value as any })}
                    className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none bg-white"
                  >
                    <option value="Wholesaler">Wholesaler / Regional Importer</option>
                    <option value="Boutique Chain">Boutique Chain (Multi-door)</option>
                    <option value="Department Store">Department Store</option>
                    <option value="E-commerce Brand">Digital / E-commerce Brand</option>
                    <option value="Distributor">Country Distributor</option>
                    <option value="Other">Other Apparel Buying Group</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                    Country of Headquarters *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.country}
                    onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                    placeholder="e.g. United Kingdom, UAE, Germany, USA"
                    className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                    Company Website / Instagram (Optional)
                  </label>
                  <input
                    type="text"
                    value={formData.website}
                    onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                    placeholder="https://sterlingboutiques.co.uk"
                    className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                    Expected Seasonal Sourcing Volume
                  </label>
                  <select
                    value={formData.expectedOrderVolume}
                    onChange={(e) => setFormData({ ...formData, expectedOrderVolume: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none bg-white"
                  >
                    <option value="Under 500 units">Under 500 units</option>
                    <option value="500 - 1,000 units">500 – 1,000 units</option>
                    <option value="1,000 - 5,000 units">1,000 – 5,000 units</option>
                    <option value="5,000 - 15,000 units">5,000 – 15,000 units</option>
                    <option value="15,000+ units">15,000+ units</option>
                  </select>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-charcoal-900 hover:bg-gold-600 text-white font-semibold text-xs tracking-wider uppercase rounded transition flex items-center justify-center gap-2 shadow-sm"
                >
                  {loading ? 'Submitting Application...' : 'Submit Wholesale Buyer Application'}
                </button>
              </div>

              <div className="text-center text-xs text-charcoal-500 pt-2">
                Already registered?{' '}
                <Link href="/login" className="font-semibold text-gold-700 hover:underline">
                  Sign in to your account
                </Link>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
