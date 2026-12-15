'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle,
  Eye,
  EyeOff,
  Loader2,
  Lock,
} from 'lucide-react';

function ResetPasswordInner() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token') || '';

  const [checking, setChecking] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);
  const [tokenError, setTokenError] = useState<string | null>(null);

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (!token) {
      setChecking(false);
      setTokenValid(false);
      setTokenError('Recovery token is missing. Please request a new password reset link.');
      return;
    }

    fetch(`/api/auth/reset-password?token=${encodeURIComponent(token)}`, {
      cache: 'no-store',
    })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!active) return;
        if (res.ok && data.valid) {
          setTokenValid(true);
        } else {
          setTokenValid(false);
          setTokenError(
            data.error || 'This password recovery link is invalid or has expired.'
          );
        }
      })
      .catch(() => {
        if (!active) return;
        setTokenValid(false);
        setTokenError('Unable to verify recovery link. Please try again.');
      })
      .finally(() => {
        if (active) setChecking(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (password !== confirmPassword) {
      setSubmitError('Passwords do not match.');
      return;
    }
    if (
      password.length < 8 ||
      !/[A-Za-z]/.test(password) ||
      !/[0-9]/.test(password)
    ) {
      setSubmitError(
        'Password must be at least 8 characters and include at least one letter and one number.'
      );
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password, confirmPassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setSubmitError(data.error || 'Failed to update password.');
        return;
      }
      setSuccessMessage(
        data.message || 'Your password has been updated successfully.'
      );
    } catch (err: any) {
      setSubmitError(err?.message || 'Failed to update password.');
    } finally {
      setSubmitting(false);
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
            SECURE PASSWORD RESET
          </div>
          <h1 className="text-xl font-bold text-[#111111] pt-2">
            Create New Password
          </h1>
        </div>

        {checking ? (
          <div className="py-10 text-center space-y-3 text-xs text-charcoal-500">
            <Loader2 className="w-6 h-6 animate-spin mx-auto text-[#C5A059]" />
            <p>Verifying your recovery link...</p>
          </div>
        ) : successMessage ? (
          <div className="space-y-4">
            <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-2">
              <div className="flex items-center gap-2 font-bold">
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Password Updated</span>
              </div>
              <p>{successMessage}</p>
            </div>
            <Link
              href="/login"
              className="w-full py-3 bg-[#111111] hover:bg-[#C5A059] hover:text-[#0A0A0A] text-white font-semibold text-xs tracking-wider uppercase rounded-lg transition flex items-center justify-center gap-2"
            >
              <span>Sign In with New Password</span>
            </Link>
          </div>
        ) : !tokenValid ? (
          <div className="space-y-4">
            <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 space-y-2">
              <div className="flex items-center gap-2 font-bold">
                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                <span>Recovery Link Unavailable</span>
              </div>
              <p>{tokenError}</p>
            </div>
            <Link
              href="/forgot-password"
              className="w-full py-3 bg-[#111111] hover:bg-[#C5A059] hover:text-[#0A0A0A] text-white font-semibold text-xs tracking-wider uppercase rounded-lg transition flex items-center justify-center gap-2"
            >
              <span>Request a New Recovery Link</span>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {submitError && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                {submitError}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#111111] mb-1">
                New Password *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-charcoal-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 8 chars, letters & numbers"
                  className="w-full pl-9 pr-10 py-2.5 text-xs sm:text-sm border border-charcoal-300 rounded-lg focus:border-[#C5A059] focus:outline-none"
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
              <label className="block text-xs font-semibold text-[#111111] mb-1">
                Confirm New Password *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-charcoal-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type={showConfirm ? 'text' : 'password'}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full pl-9 pr-10 py-2.5 text-xs sm:text-sm border border-charcoal-300 rounded-lg focus:border-[#C5A059] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((p) => !p)}
                  aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-charcoal-400 hover:text-charcoal-700"
                >
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-[#111111] hover:bg-[#C5A059] hover:text-[#0A0A0A] disabled:opacity-60 text-white font-semibold text-xs tracking-wider uppercase rounded-lg transition flex items-center justify-center gap-2 shadow-sm"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{submitting ? 'Updating Password...' : 'Update Password'}</span>
            </button>
          </form>
        )}

        <div className="text-center pt-2 border-t border-charcoal-100">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#84652A] hover:text-[#C5A059] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Sign In</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[70vh] flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-[#C5A059]" />
        </div>
      }
    >
      <ResetPasswordInner />
    </Suspense>
  );
}
