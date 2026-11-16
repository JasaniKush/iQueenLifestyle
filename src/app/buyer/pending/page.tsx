'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { Clock, ShieldAlert, MessageSquare, ArrowLeft, RefreshCw } from 'lucide-react';

export default function BuyerPendingPage() {
  const { user, company, refreshUser } = useAuth();

  return (
    <div className="min-h-[75vh] flex items-center justify-center py-16 px-4 bg-champagne-50/30">
      <div className="max-w-lg w-full bg-white p-8 rounded-xl border border-charcoal-200 shadow-luxury text-center space-y-6">
        <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto">
          <Clock className="w-10 h-10 animate-pulse" />
        </div>

        <div className="space-y-2">
          <span className="text-[10px] font-bold tracking-widest3 uppercase text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1 rounded-full">
            Account Status: Pending Admin Verification
          </span>
          <h1 className="font-serif text-3xl font-bold text-charcoal-900 pt-2">
            Application Under Review
          </h1>
          <p className="text-xs text-charcoal-600 max-w-sm mx-auto">
            Hello {user?.full_name || 'Buyer'}, your wholesale account application for{' '}
            <strong>{company?.company_name || 'your company'}</strong> has been submitted to the iQueen Lifestyle export compliance desk.
          </p>
        </div>

        <div className="p-4 bg-champagne-50 rounded-lg border border-gold-200 text-left text-xs text-charcoal-700 space-y-2">
          <div className="font-semibold text-charcoal-900">
            Why is approval required?
          </div>
          <p>
            To protect our international brand partners and proprietary export tech-packs, our full catalogue and wholesale pricing are restricted to vetted retail buyers, boutique owners, and apparel distributors.
          </p>
          <div className="pt-1 text-[11px] font-mono text-charcoal-500">
            Registered Email: {user?.email}
          </div>
        </div>

        <div className="space-y-3 pt-2">
          <a
            href={`https://wa.me/919820012345?text=${encodeURIComponent(
              `Hello iQueen Lifestyle team, I have submitted a wholesale buyer registration for ${company?.company_name || 'my business'} (${user?.email}). Please assist in expediting our account verification.`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs tracking-wider uppercase rounded transition flex items-center justify-center gap-2 shadow-sm"
          >
            <MessageSquare className="w-4 h-4" />
            Expedite via WhatsApp Desk
          </a>

          <button
            onClick={() => refreshUser()}
            className="w-full py-2.5 bg-charcoal-100 hover:bg-charcoal-200 text-charcoal-800 font-semibold text-xs uppercase tracking-wider rounded transition flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Check Verification Status
          </button>
        </div>

        <div className="pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-charcoal-500 hover:text-gold-700 transition font-medium"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Return to Homepage
          </Link>
        </div>
      </div>
    </div>
  );
}
