'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { Shield, UserCheck, Clock, ArrowRight, Lock, Sparkles } from 'lucide-react';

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
      if (targetEmail.includes('admin')) {
        router.push('/admin/dashboard');
      } else {
        router.push('/catalogue');
      }
    } else {
      setError(res.error || 'Failed to authenticate');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-champagne-50/30">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-xl border border-charcoal-200 shadow-luxury">
        <div className="text-center space-y-2">
          <Link href="/" className="inline-block font-serif text-3xl font-bold tracking-widest text-charcoal-900">
            iQUEEN <span className="text-gold-600">LIFESTYLE</span>
          </Link>
          <div className="text-[10px] font-mono tracking-widest3 uppercase text-gold-700 font-semibold">
            B2B WHOLESALE PORTAL
          </div>
          <h2 className="text-xl font-bold text-charcoal-900 pt-2">
            Sign In to Your Account
          </h2>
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
            {loading ? 'Authenticating...' : 'Sign In to Portal'}
          </button>
        </form>

        {/* 1-Click Fast Login for Evaluators & Testing */}
        <div className="pt-4 border-t border-charcoal-100 space-y-2">
          <div className="text-[11px] font-semibold text-charcoal-500 uppercase tracking-wider text-center">
            Instant Demo Profiles
          </div>

          <div className="grid grid-cols-1 gap-2">
            <button
              onClick={() => handleLogin('admin@iqueenlifestyle.com')}
              className="w-full p-2.5 rounded border border-gold-300 bg-gold-50/60 hover:bg-gold-100/60 text-left flex items-center gap-2.5 transition text-xs"
            >
              <Shield className="w-4 h-4 text-gold-700 flex-shrink-0" />
              <div className="flex-1">
                <div className="font-bold text-charcoal-900">Administrator</div>
                <div className="text-[10px] text-charcoal-500 font-mono">admin@iqueenlifestyle.com</div>
              </div>
              <span className="text-[10px] font-semibold text-gold-800 bg-white px-2 py-0.5 rounded border border-gold-200">
                Full Access
              </span>
            </button>

            <button
              onClick={() => handleLogin('elena@nordicvogue.se')}
              className="w-full p-2.5 rounded border border-emerald-300 bg-emerald-50/60 hover:bg-emerald-100/60 text-left flex items-center gap-2.5 transition text-xs"
            >
              <UserCheck className="w-4 h-4 text-emerald-700 flex-shrink-0" />
              <div className="flex-1">
                <div className="font-bold text-charcoal-900">Approved Wholesale Buyer</div>
                <div className="text-[10px] text-charcoal-500 font-mono">elena@nordicvogue.se (Sweden)</div>
              </div>
              <span className="text-[10px] font-semibold text-emerald-800 bg-white px-2 py-0.5 rounded border border-emerald-200">
                Catalogue Unlocked
              </span>
            </button>

            <button
              onClick={() => handleLogin('sarah@velvethorizon.com')}
              className="w-full p-2.5 rounded border border-amber-300 bg-amber-50/60 hover:bg-amber-100/60 text-left flex items-center gap-2.5 transition text-xs"
            >
              <Clock className="w-4 h-4 text-amber-700 flex-shrink-0" />
              <div className="flex-1">
                <div className="font-bold text-charcoal-900">Pending Buyer Profile</div>
                <div className="text-[10px] text-charcoal-500 font-mono">sarah@velvethorizon.com (USA)</div>
              </div>
              <span className="text-[10px] font-semibold text-amber-800 bg-white px-2 py-0.5 rounded border border-amber-200">
                Pending Approval
              </span>
            </button>
          </div>
        </div>

        <div className="text-center pt-2">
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
