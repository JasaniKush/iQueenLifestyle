'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';

export default function LoginPage() {
  const router = useRouter();
  const { loginAs, user } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('password123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (targetEmail: string) => {
    setLoading(true);
    setError(null);
    const res = await loginAs(targetEmail);
    setLoading(false);

    if (res.success) {
      router.push('/catalogue');
    } else {
      setError(res.error || 'Failed to authenticate');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-champagne-50/30">
      <div className="max-w-md w-full space-y-6 sm:space-y-8 bg-white p-6 sm:p-8 rounded-xl border border-charcoal-200 shadow-luxury">
        <div className="text-center space-y-2">
          <Link href="/" className="inline-block font-serif text-3xl font-bold tracking-widest text-charcoal-900">
            iQUEEN <span className="text-gold-600">LIFESTYLE</span>
          </Link>
          <div className="text-[10px] font-mono tracking-widest3 uppercase text-gold-700 font-semibold">
            B2B WHOLESALE PORTAL
          </div>
          <h1 className="text-xl font-bold text-charcoal-900 pt-2">
            Wholesale Buyer Sign In
          </h1>
          <p className="text-xs text-charcoal-500">
            Access private wholesale lookbooks, technical specifications & RFQ carts.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded bg-red-50 border border-red-200 text-xs text-red-700">
            {error}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleLogin(email);
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-xs font-semibold text-charcoal-800 mb-1">
              Business Email Address *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. buyer@company.com"
              className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold text-charcoal-800">
                Password *
              </label>
              <span className="text-[11px] text-gold-700 hover:underline cursor-pointer">
                Forgot password?
              </span>
            </div>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-charcoal-900 hover:bg-gold-600 text-white font-semibold text-xs tracking-wider uppercase rounded transition flex items-center justify-center gap-2 shadow-sm"
          >
            {loading ? 'Authenticating...' : 'Sign In to Buyer Portal'}
          </button>
        </form>

        <div className="text-center pt-2 border-t border-charcoal-100">
          <p className="text-xs text-charcoal-500">
            Do not have an approved buyer account?{' '}
            <Link href="/register" className="font-semibold text-gold-700 hover:underline">
              Apply as a Wholesale Buyer
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
