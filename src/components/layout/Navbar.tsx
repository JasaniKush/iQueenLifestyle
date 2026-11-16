'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { useRfq } from '@/lib/rfq-context';
import { RfqDrawer } from '@/components/rfq/RfqDrawer';
import {
  ShoppingBag,
  User,
  Shield,
  Lock,
  Menu,
  X,
  Sparkles,
  ArrowRight,
  Globe,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, isAdmin, isApprovedBuyer, isPendingBuyer } = useAuth();
  const { totalUnits } = useRfq();
  const [isRfqOpen, setIsRfqOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-charcoal-100 transition-all">
        {/* Top announcement bar */}
        <div className="bg-charcoal-900 text-white text-[11px] py-1 px-4 text-center tracking-wider font-light flex items-center justify-center gap-4">
          <span className="flex items-center gap-1.5 text-gold-300">
            <Globe className="w-3 h-3 text-gold-400" />
            Direct Manufacturer & Exporter of Women&apos;s Western Wear
          </span>
          <span className="hidden md:inline text-charcoal-500">•</span>
          <span className="hidden md:inline text-charcoal-300">
            FOB Mumbai / CIF Worldwide Delivery
          </span>
          <span className="hidden md:inline text-charcoal-500">•</span>
          <span className="hidden md:inline text-gold-300">
            Wholesale Inquiries: +91 98200 12345
          </span>
        </div>

        {/* Main Navbar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Left: Mobile menu toggle */}
            <div className="flex items-center lg:hidden">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 text-charcoal-700 hover:text-charcoal-900"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>

            {/* Logo */}
            <div className="flex-1 lg:flex-none flex items-center justify-center lg:justify-start">
              <Link href="/" className="group flex flex-col items-center lg:items-start">
                <div className="flex items-center gap-1.5">
                  <span className="font-serif text-2xl sm:text-3xl tracking-widest font-bold text-charcoal-900 group-hover:text-gold-600 transition">
                    iQUEEN
                  </span>
                  <span className="text-[10px] tracking-widest uppercase font-mono font-semibold px-1.5 py-0.5 rounded bg-gold-100 text-gold-800 border border-gold-300">
                    B2B
                  </span>
                </div>
                <span className="text-[9px] tracking-widest3 uppercase text-gold-700 font-semibold -mt-0.5">
                  Fashion Beyond Borders.
                </span>
              </Link>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center space-x-8">
              <Link
                href="/collections"
                className="text-xs uppercase tracking-widest font-medium text-charcoal-700 hover:text-gold-600 transition"
              >
                Collections
              </Link>

              <Link
                href="/catalogue"
                className="text-xs uppercase tracking-widest font-medium text-charcoal-700 hover:text-gold-600 transition flex items-center gap-1.5"
              >
                <span>Catalogue</span>
                {!isApprovedBuyer && !isAdmin ? (
                  <span className="text-[10px] text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.2 rounded-full flex items-center gap-0.5">
                    <Lock className="w-2.5 h-2.5" /> Gated
                  </span>
                ) : (
                  <span className="text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.2 rounded-full font-bold">
                    Unlocked
                  </span>
                )}
              </Link>

              <Link
                href="/about"
                className="text-xs uppercase tracking-widest font-medium text-charcoal-700 hover:text-gold-600 transition"
              >
                Manufacturing
              </Link>

              <Link
                href="/contact"
                className="text-xs uppercase tracking-widest font-medium text-charcoal-700 hover:text-gold-600 transition"
              >
                Contact & Export
              </Link>
            </nav>

            {/* Right actions */}
            <div className="flex items-center space-x-3 sm:space-x-4">
              {/* RFQ Enquiry Drawer Button */}
              <button
                onClick={() => setIsRfqOpen(true)}
                className="relative p-2.5 text-charcoal-700 hover:text-gold-600 transition rounded-full hover:bg-champagne-50 border border-transparent hover:border-gold-200"
                title="Wholesale RFQ Cart"
              >
                <ShoppingBag className="w-5 h-5" />
                {totalUnits > 0 && (
                  <span className="absolute top-1 right-1 w-5 h-5 rounded-full bg-gold-500 text-charcoal-950 text-[10px] font-bold flex items-center justify-center shadow-xs">
                    {totalUnits > 99 ? '99+' : totalUnits}
                  </span>
                )}
              </button>

              {/* User Account / Admin CTA */}
              {isAdmin ? (
                <Link
                  href="/admin/dashboard"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 bg-charcoal-900 text-gold-300 hover:bg-charcoal-800 rounded border border-gold-400/40 transition"
                >
                  <Shield className="w-3.5 h-3.5 text-gold-400" />
                  <span className="hidden sm:inline">Admin Panel</span>
                </Link>
              ) : isApprovedBuyer ? (
                <Link
                  href="/buyer/dashboard"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 bg-champagne-100 text-charcoal-900 hover:bg-gold-500 hover:text-white rounded border border-gold-300 transition"
                >
                  <User className="w-3.5 h-3.5 text-gold-700" />
                  <span className="hidden sm:inline">Buyer Portal</span>
                </Link>
              ) : isPendingBuyer ? (
                <Link
                  href="/buyer/pending"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 bg-amber-50 text-amber-900 hover:bg-amber-100 rounded border border-amber-300 transition"
                >
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
                  <span className="hidden sm:inline">Pending Verification</span>
                </Link>
              ) : (
                <div className="flex items-center gap-2">
                  <Link
                    href="/login"
                    className="text-xs font-medium text-charcoal-700 hover:text-gold-700 px-2 py-1"
                  >
                    Log In
                  </Link>
                  <Link
                    href="/register"
                    className="inline-flex items-center gap-1 text-xs font-semibold px-3.5 py-2 bg-charcoal-900 hover:bg-gold-600 text-white rounded transition shadow-xs"
                  >
                    <span>Wholesale Access</span>
                    <ArrowRight className="w-3 h-3 text-gold-300" />
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile menu dropdown */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-charcoal-100 bg-white px-4 pt-3 pb-6 space-y-3">
            <Link
              href="/collections"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-medium text-charcoal-800 hover:text-gold-600"
            >
              Collections
            </Link>
            <Link
              href="/catalogue"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-medium text-charcoal-800 hover:text-gold-600 flex items-center justify-between"
            >
              <span>Full Catalogue</span>
              <span className="text-[10px] text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                {isApprovedBuyer ? 'Unlocked' : 'Private RFQ'}
              </span>
            </Link>
            <Link
              href="/about"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-medium text-charcoal-800 hover:text-gold-600"
            >
              Manufacturing & Export
            </Link>
            <Link
              href="/contact"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-medium text-charcoal-800 hover:text-gold-600"
            >
              Contact Us
            </Link>
            <div className="pt-3 border-t border-charcoal-100 flex flex-col gap-2">
              <Link
                href="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2.5 bg-charcoal-900 text-white rounded text-xs font-semibold uppercase tracking-wider"
              >
                Apply as Wholesale Buyer
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* RFQ Drawer component */}
      <RfqDrawer isOpen={isRfqOpen} onClose={() => setIsRfqOpen(false)} />
    </>
  );
};
