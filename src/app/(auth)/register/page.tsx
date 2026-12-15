'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { useRfq } from '@/lib/rfq-context';
import { CheckCircle, ShieldCheck, Clock, ArrowRight, Lock, Globe, ShoppingBag, Sparkles, Eye, EyeOff } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const { loginAs } = useAuth();
  const { items, totalUnits } = useRfq();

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
    password: '',
    confirmPassword: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [registeredEmail, setRegisteredEmail] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match. Please re-enter.');
      return;
    }
    if (formData.password.length < 8 || !/[A-Za-z]/.test(formData.password) || !/[0-9]/.test(formData.password)) {
      setError('Password must be at least 8 characters and include both letters and numbers.');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (res.ok) {
        setRegisteredEmail(formData.email);
        await loginAs(formData.email, formData.password);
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
    <div className="min-h-[85vh] py-8 sm:py-12 px-3 sm:px-6 lg:px-8 bg-champagne-50/30 flex items-center justify-center">
      <div className="max-w-2xl w-full bg-white p-5 sm:p-8 lg:p-10 rounded-xl border border-charcoal-200 shadow-luxury">
        {registeredEmail ? (
          <div className="text-center py-6 sm:py-8 space-y-4 sm:space-y-5">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto">
              <Clock className="w-8 h-8 sm:w-10 sm:h-10" />
            </div>

            <div className="space-y-1">
              <span className="text-[10px] uppercase tracking-widest2 text-amber-700 font-bold">
                Application Received &bull; Status: Pending Verification
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal-900">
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
                Your registration for <strong>{formData.companyName}</strong> has been assigned to our export desk. We will verify your company credentials and activate full digital catalogue access and bulk RFQ submission.
              </p>
              {items.length > 0 && (
                <div className="pt-2 border-t border-gold-200/80 text-[11px] text-gold-900 font-semibold flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <ShoppingBag className="w-3.5 h-3.5 text-gold-700" />
                    Enquiry List Preserved:
                  </span>
                  <span className="font-mono bg-gold-200/60 px-2 py-0.5 rounded">
                    {items.length} style(s) &bull; {totalUnits} total pcs
                  </span>
                </div>
              )}
            </div>

            <div className="pt-3 sm:pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href="/buyer/pending"
                className="w-full sm:w-auto px-6 py-3 bg-charcoal-900 text-white rounded-lg text-xs font-semibold uppercase tracking-wider hover:bg-charcoal-800 transition text-center"
              >
                View Account Pending Status
              </Link>
              <Link
                href="/catalogue"
                className="w-full sm:w-auto px-6 py-3 bg-champagne-100 text-charcoal-900 border border-gold-300 rounded-lg text-xs font-semibold uppercase tracking-wider hover:bg-gold-500 hover:text-white transition text-center"
              >
                Continue Browsing Catalogue
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-5 sm:space-y-6">
            <div className="text-center space-y-1.5 sm:space-y-2">
              <Link href="/" className="inline-block font-serif text-2xl sm:text-3xl font-bold tracking-widest text-charcoal-900">
                iQUEEN <span className="text-gold-600">LIFESTYLE</span>
              </Link>
              <h1 className="font-serif text-xl sm:text-2xl font-bold text-charcoal-900">
                Wholesale Buyer Application
              </h1>
              <p className="text-xs text-charcoal-500 max-w-md mx-auto">
                Apply for wholesale buyer credentials to unlock complete international tech-packs, grading tables, and direct FOB quotation system.
              </p>
            </div>

            {/* Preserved items notice if coming from enquiry cart */}
            {items.length > 0 && (
              <div className="p-3.5 bg-champagne-50 border border-gold-300 rounded-lg text-xs space-y-1">
                <div className="flex items-center justify-between font-semibold text-charcoal-900">
                  <span className="flex items-center gap-1.5 text-gold-800 font-bold">
                    <ShoppingBag className="w-4 h-4 text-gold-600" />
                    Preserved Wholesale Enquiry List
                  </span>
                  <span className="font-mono text-gold-900 bg-gold-200/60 px-2 py-0.5 rounded text-[11px] font-bold">
                    {items.length} style(s) &bull; {totalUnits} total pcs
                  </span>
                </div>
                <p className="text-charcoal-600 text-[11px] leading-relaxed">
                  Your selected products and quantities are preserved. Complete registration to unlock formal quotation submission.
                </p>
              </div>
            )}

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 text-xs text-red-700 rounded-lg">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                <div>
                  <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                    Contact Person Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    autoComplete="name"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    placeholder="e.g. Jessica Sterling"
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm border border-charcoal-300 rounded-lg focus:border-gold-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                    Official Business Email *
                  </label>
                  <input
                    type="email"
                    required
                    inputMode="email"
                    autoComplete="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="jessica@sterlingboutiques.com"
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm border border-charcoal-300 rounded-lg focus:border-gold-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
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
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm border border-charcoal-300 rounded-lg focus:border-gold-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                    Phone / WhatsApp (with Country Code) *
                  </label>
                  <input
                    type="tel"
                    required
                    inputMode="tel"
                    autoComplete="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+44 20 7946 0912"
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm border border-charcoal-300 rounded-lg focus:border-gold-500 focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                <div>
                  <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                    Business Model / Type *
                  </label>
                  <select
                    value={formData.businessType}
                    onChange={(e) => setFormData({ ...formData, businessType: e.target.value as any })}
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm border border-charcoal-300 rounded-lg focus:border-gold-500 focus:outline-none bg-white"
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
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm border border-charcoal-300 rounded-lg focus:border-gold-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                <div>
                  <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                    Company Website / Instagram (Optional)
                  </label>
                  <input
                    type="text"
                    value={formData.website}
                    onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                    placeholder="https://sterlingboutiques.com"
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm border border-charcoal-300 rounded-lg focus:border-gold-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                    Expected Seasonal Sourcing Volume
                  </label>
                  <select
                    value={formData.expectedOrderVolume}
                    onChange={(e) => setFormData({ ...formData, expectedOrderVolume: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm border border-charcoal-300 rounded-lg focus:border-gold-500 focus:outline-none bg-white"
                  >
                    <option value="Under 500 units">Under 500 units</option>
                    <option value="500 - 1,000 units">500 &ndash; 1,000 units</option>
                    <option value="1,000 - 5,000 units">1,000 &ndash; 5,000 units</option>
                    <option value="5,000 - 15,000 units">5,000 &ndash; 15,000 units</option>
                    <option value="15,000+ units">15,000+ units</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                <div>
                  <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                    Create Password *
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      autoComplete="new-password"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      placeholder="Min 8 chars, letters & numbers"
                      className="w-full pl-3.5 pr-10 py-2.5 text-xs sm:text-sm border border-charcoal-300 rounded-lg focus:border-gold-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-charcoal-400 hover:text-charcoal-700"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                    Confirm Password *
                  </label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    placeholder="Re-enter password"
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm border border-charcoal-300 rounded-lg focus:border-gold-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 bg-charcoal-900 hover:bg-gold-600 text-white font-semibold text-xs tracking-wider uppercase rounded-lg transition flex items-center justify-center gap-2 shadow-sm cursor-pointer active:scale-95"
                >
                  {loading ? 'Submitting Application...' : 'Submit Wholesale Buyer Application'}
                </button>
              </div>

              <div className="text-center text-xs text-charcoal-500 pt-1">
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
