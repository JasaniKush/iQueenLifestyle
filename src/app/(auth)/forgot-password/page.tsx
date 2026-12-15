'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle, Loader2, Mail } from 'lucide-react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmittedMessage(null);

    const cleaned = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setError('Please enter a valid business email address.');
      return;
    }

    try {
      setLoading(true);
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleaned }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || 'Unable to process recovery request.');
        return;
      }
      setSubmittedMessage(
        data.message ||
          'If a wholesale buyer account exists for that email address, a password recovery link has been sent.'
      );
    } catch (err: any) {
      setError(err?.message || 'Unable to process recovery request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-champagne-50/30">
      <div className="max-w-md w-full space-y-6 bg-white p-6 sm:p-8 rounded-xl border border-charcoal-200 shadow-luxury">
        <div className="text-center space-y-2">
          <Link
            href="/"
            className="inline-block font-serif text-3xl font-bold tracking-widest text-[#111111]"
          >
            iQUEEN <span className="text-[#C5A059]">LIFESTYLE</span>
          </Link>
          <div className="text-[10px] font-mono tracking-widest3 uppercase text-[#84652A] font-semibold">
            B2B ACCOUNT RECOVERY
          </div>
          <h1 className="text-xl font-bold text-[#111111] pt-2">
            Reset Buyer Password
          </h1>
          <p className="text-xs text-charcoal-500">
            Enter your registered business email address and we will send you a secure recovery link.
          </p>
        </div>

        {submittedMessage ? (
          <div className="space-y-4">
            <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-2">
              <div className="flex items-center gap-2 font-bold">
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Recovery Instructions Sent</span>
              </div>
              <p className="leading-relaxed">{submittedMessage}</p>
              <p className="text-[11px] text-emerald-700">
                Please check your inbox (and spam folder). Recovery links remain valid for 30 minutes.
              </p>
            </div>

            <Link
              href="/login"
              className="w-full py-3 bg-[#111111] hover:bg-[#C5A059] hover:text-[#0A0A0A] text-white font-semibold text-xs tracking-wider uppercase rounded-lg transition flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Return to Sign In</span>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#111111] mb-1">
                Registered Business Email *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-charcoal-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. buyer@company.com"
                  className="w-full pl-9 pr-3.5 py-2.5 text-xs sm:text-sm border border-charcoal-300 rounded-lg focus:border-[#C5A059] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#111111] hover:bg-[#C5A059] hover:text-[#0A0A0A] disabled:opacity-60 text-white font-semibold text-xs tracking-wider uppercase rounded-lg transition flex items-center justify-center gap-2 shadow-sm"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{loading ? 'Sending Recovery Link...' : 'Send Password Recovery Link'}</span>
            </button>
          </form>
        )}

        <div className="text-center pt-2 border-t border-charcoal-100">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#84652A] hover:text-[#C5A059] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Wholesale Buyer Sign In</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
