'use client';

import React, { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { Shield, Lock, Eye, EyeOff, AlertTriangle } from 'lucide-react';

export default function AdminLoginPage() {
  const { adminLogin } = useAuth();
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await adminLogin(mobile, password);

    if (res.success) {
      // Hard navigation ensures HTTP-only session cookie is transmitted on initial document load
      window.location.href = '/admin/dashboard';
    } else {
      setLoading(false);
      setError(res.error || 'Authentication failed. Please verify your mobile number and password.');
    }
  };

  return (
    <div className="min-h-screen bg-[#0d0f12] text-white flex flex-col justify-center items-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="font-serif text-2xl font-bold tracking-widest text-white">
            iQUEEN <span className="text-gold-400">LIFESTYLE</span>
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-gold-500/10 border border-gold-500/30 rounded-full text-[10px] font-mono tracking-widest uppercase text-gold-400">
            <Shield className="w-3 h-3" />
            <span>Administrator Access Gate</span>
          </div>
          <h1 className="text-lg font-bold tracking-tight text-white pt-1">
            Sign In to Admin Portal
          </h1>
        </div>

        {/* Security Notice */}
        <div className="bg-charcoal-900/90 border border-gold-500/20 rounded-lg p-3 text-xs flex items-center gap-2.5 text-charcoal-300">
          <Lock className="w-4 h-4 text-gold-400 flex-shrink-0" />
          <div className="text-[11px] leading-relaxed">
            Restricted access. Pre-authorized administrator mobile number and custom password required.
          </div>
        </div>

        {/* Error message */}
        {error && (
          <div className="p-3.5 rounded-lg bg-red-950/70 border border-red-500/50 text-xs text-red-200 flex items-start gap-2.5 animate-in fade-in duration-200">
            <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
            <div className="flex-1">{error}</div>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="bg-charcoal-900/90 border border-charcoal-800 rounded-xl p-6 sm:p-8 space-y-5 shadow-2xl">
          <div>
            <label className="block text-xs font-semibold text-charcoal-200 uppercase tracking-wider mb-1.5">
              Authorized Mobile Number *
            </label>
            <input
              type="tel"
              required
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              placeholder=""
              className="w-full px-3.5 py-2.5 bg-charcoal-950/90 border border-charcoal-700 rounded-md text-white placeholder-charcoal-500 text-xs focus:border-gold-500 focus:ring-1 focus:ring-gold-500 focus:outline-none font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-charcoal-200 uppercase tracking-wider mb-1.5">
              Password *
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter administrator password"
                className="w-full px-3.5 py-2.5 bg-charcoal-950/90 border border-charcoal-700 rounded-md text-white placeholder-charcoal-500 text-xs focus:border-gold-500 focus:ring-1 focus:ring-gold-500 focus:outline-none pr-10 font-mono"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-2.5 text-charcoal-400 hover:text-white transition"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gold-500 hover:bg-gold-400 text-charcoal-950 font-bold text-xs uppercase tracking-widest rounded-md transition flex items-center justify-center gap-2 shadow-lg disabled:opacity-50"
          >
            {loading ? (
              <span className="inline-flex items-center gap-2">
                <span className="w-3.5 h-3.5 border-2 border-charcoal-950 border-t-transparent rounded-full animate-spin" />
                Verifying Credentials...
              </span>
            ) : (
              <span className="inline-flex items-center gap-2">
                <Shield className="w-4 h-4" />
                Sign In to Admin Portal
              </span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
