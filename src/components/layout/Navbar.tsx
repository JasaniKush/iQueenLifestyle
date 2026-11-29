'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { useRfq } from '@/lib/rfq-context';
import {
  ShoppingBag,
  User,
  Shield,
  Menu,
  X,
  Sparkles,
  ArrowRight,
  Globe,
  Search,
  Phone,
  MessageSquare,
  ChevronRight,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const router = useRouter();
  const { user, isAdmin, isApprovedBuyer, isPendingBuyer } = useAuth();
  const { totalUnits, openCart } = useRfq();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const handleMobileSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/catalogue?search=${encodeURIComponent(searchQuery.trim())}`);
      setMobileSearchOpen(false);
      setSearchQuery('');
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-charcoal-100 transition-all">
        {/* Top announcement bar: Responsive across mobile and desktop */}
        <div className="bg-charcoal-900 text-white text-[10px] sm:text-[11px] py-1 px-3 sm:px-4 text-center tracking-wider font-light flex items-center justify-center gap-2 sm:gap-4 overflow-hidden">
          <span className="flex items-center gap-1.5 text-gold-300">
            <Globe className="w-3 h-3 text-gold-400 shrink-0" />
            <span>Direct Manufacturer &amp; Exporter &bull; Combined Cart MOQ: 100 Pcs</span>
          </span>
          <span className="hidden sm:inline text-charcoal-500">•</span>
          <span className="hidden sm:inline text-charcoal-300">
            FOB / CIF Worldwide Delivery
          </span>
        </div>

        {/* Main Navbar: Preserves Desktop (lg:h-20) while compact on mobile (h-16) */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 lg:h-20 gap-4">
            {/* Logo */}
            <div className="flex items-center shrink-0">
              <Link href="/" className="group flex flex-col items-start">
                <div className="flex items-center gap-1.5">
                  <span className="font-serif text-2xl sm:text-3xl tracking-widest font-bold text-charcoal-900 group-hover:text-gold-600 transition">
                    iQUEEN
                  </span>
                  <span className="text-[10px] tracking-widest uppercase font-mono font-semibold px-1.5 py-0.5 rounded bg-gold-100 text-gold-800 border border-gold-300 leading-none">
                    B2B
                  </span>
                </div>
                <span className="text-[8px] sm:text-[9px] tracking-widest3 uppercase text-gold-700 font-semibold -mt-0.5">
                  Fashion Beyond Borders.
                </span>
              </Link>
            </div>

            {/* Desktop Navigation (Consistent 14px, medium weight, standardized tracking, no wrapping) */}
            <nav className="hidden lg:flex items-center gap-5 xl:gap-8">
              <Link
                href="/collections"
                className="text-sm font-medium tracking-wider uppercase text-charcoal-700 hover:text-gold-600 transition whitespace-nowrap"
              >
                Collections
              </Link>

              <Link
                href="/catalogue"
                className="text-sm font-medium tracking-wider uppercase text-charcoal-700 hover:text-gold-600 transition inline-flex items-center gap-2 whitespace-nowrap"
              >
                <span>Catalogue</span>
                {isApprovedBuyer || isAdmin ? (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-normal normal-case bg-emerald-50 text-emerald-800 border border-emerald-200 leading-none whitespace-nowrap">
                    Unlocked
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium tracking-normal normal-case bg-champagne-100/90 text-gold-900 border border-gold-300/60 leading-none whitespace-nowrap shadow-2xs">
                    <Sparkles className="w-2.5 h-2.5 text-gold-600 shrink-0" />
                    <span>Browse Free</span>
                  </span>
                )}
              </Link>

              <Link
                href="/about"
                className="text-sm font-medium tracking-wider uppercase text-charcoal-700 hover:text-gold-600 transition whitespace-nowrap"
              >
                About Us
              </Link>

              <Link
                href="/manufacturing"
                className="text-sm font-medium tracking-wider uppercase text-charcoal-700 hover:text-gold-600 transition whitespace-nowrap"
              >
                Manufacturing
              </Link>

              <Link
                href="/contact"
                className="text-sm font-medium tracking-wider uppercase text-charcoal-700 hover:text-gold-600 transition whitespace-nowrap"
              >
                Contact &amp; Export
              </Link>
            </nav>

            {/* Right actions: Desktop & Mobile Header Icons */}
            <div className="flex items-center gap-2 sm:gap-3.5 shrink-0">
              {/* Mobile Search Toggle Button (< 1024px) */}
              <button
                type="button"
                onClick={() => setMobileSearchOpen(!mobileSearchOpen)}
                aria-label="Search garments"
                className="lg:hidden p-2 text-charcoal-700 hover:text-gold-600 hover:bg-champagne-50 rounded-full transition cursor-pointer"
              >
                <Search className="w-5 h-5" />
              </button>

              {/* RFQ Enquiry Drawer Button (with Live Badge) */}
              <button
                type="button"
                onClick={() => openCart()}
                className="relative p-2 text-charcoal-700 hover:text-gold-600 transition rounded-full hover:bg-champagne-50 border border-transparent hover:border-gold-200 cursor-pointer flex items-center justify-center"
                title="Wholesale RFQ Cart"
                aria-label="Shopping Cart"
              >
                <ShoppingBag className="w-5 h-5" />
                {totalUnits > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-5 h-5 rounded-full bg-gold-500 text-charcoal-950 text-[10px] font-bold flex items-center justify-center shadow-xs border border-white leading-none">
                    {totalUnits > 99 ? '99+' : totalUnits}
                  </span>
                )}
              </button>

              {/* Desktop User Account / Wholesale Access Buttons (Hidden on mobile) */}
              <div className="hidden lg:flex items-center gap-3">
                {isAdmin ? (
                  <Link
                    href="/admin/dashboard"
                    className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider px-3.5 py-2 bg-charcoal-900 text-gold-300 hover:bg-charcoal-800 rounded border border-gold-400/40 transition whitespace-nowrap"
                  >
                    <Shield className="w-3.5 h-3.5 text-gold-400" />
                    <span>Admin Panel</span>
                  </Link>
                ) : isApprovedBuyer ? (
                  <Link
                    href="/buyer/dashboard"
                    className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider px-3.5 py-2 bg-champagne-100 text-charcoal-900 hover:bg-gold-500 hover:text-white rounded border border-gold-300 transition whitespace-nowrap"
                  >
                    <User className="w-3.5 h-3.5 text-gold-700" />
                    <span>Buyer Portal</span>
                  </Link>
                ) : isPendingBuyer ? (
                  <Link
                    href="/buyer/pending"
                    className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider px-3.5 py-2 bg-amber-50 text-amber-900 hover:bg-amber-100 rounded border border-amber-300 transition whitespace-nowrap"
                  >
                    <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
                    <span>Pending Verification</span>
                  </Link>
                ) : (
                  <div className="flex items-center gap-3">
                    <Link
                      href="/login"
                      className="text-sm font-medium uppercase tracking-wider text-charcoal-700 hover:text-gold-700 px-2.5 py-1.5 transition whitespace-nowrap"
                    >
                      Log In
                    </Link>
                    <Link
                      href="/register"
                      className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider px-4 py-2 bg-charcoal-900 hover:bg-gold-600 text-white rounded transition duration-200 shadow-xs whitespace-nowrap"
                    >
                      <span>Wholesale Access</span>
                      <ArrowRight className="w-3.5 h-3.5 text-gold-300" />
                    </Link>
                  </div>
                )}
              </div>

              {/* Mobile Hamburger Menu Button (< 1024px) */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open Navigation Menu"
                className="lg:hidden p-2 text-charcoal-800 hover:text-gold-600 rounded-md transition cursor-pointer"
              >
                <Menu className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Quick Search Bar (Toggled on Search icon tap) */}
        {mobileSearchOpen && (
          <div className="lg:hidden border-t border-charcoal-100 bg-white px-4 py-2.5 shadow-md animate-in slide-in-from-top-2 duration-200">
            <form onSubmit={handleMobileSearch} className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-charcoal-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search silhouettes, fabrics, SKU..."
                  className="w-full pl-9 pr-3 py-2 text-xs border border-charcoal-300 rounded-lg focus:outline-none focus:border-gold-500 bg-charcoal-50"
                />
              </div>
              <button
                type="submit"
                className="px-3.5 py-2 bg-charcoal-900 text-white text-xs font-semibold rounded-lg hover:bg-gold-600 transition"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setMobileSearchOpen(false)}
                className="p-1.5 text-charcoal-400 hover:text-charcoal-700"
              >
                <X className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}
      </header>

      {/* Smooth Full-Height Mobile Navigation Drawer (< 1024px) */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden overflow-hidden">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />

          {/* Drawer Panel */}
          <div className="fixed inset-y-0 right-0 max-w-full flex pl-8">
            <div className="w-screen max-w-sm bg-white shadow-2xl flex flex-col justify-between overflow-y-auto animate-in slide-in-from-right duration-300">
              {/* Drawer Top Header */}
              <div>
                <div className="p-4 border-b border-charcoal-100 flex items-center justify-between bg-champagne-50/50">
                  <div className="flex items-center gap-1.5">
                    <span className="font-serif text-xl tracking-widest font-bold text-charcoal-900">
                      iQUEEN
                    </span>
                    <span className="text-[9px] uppercase font-mono font-semibold px-1 py-0.5 rounded bg-gold-100 text-gold-800 border border-gold-300">
                      B2B
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    aria-label="Close menu"
                    className="p-2 text-charcoal-500 hover:text-charcoal-900 rounded-full hover:bg-white transition cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Navigation Links */}
                <nav className="p-4 space-y-1">
                  <Link
                    href="/"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between py-3 px-3 text-sm font-semibold text-charcoal-800 hover:bg-gold-50/60 rounded-lg transition"
                  >
                    <span>Home</span>
                    <ChevronRight className="w-4 h-4 text-charcoal-400" />
                  </Link>

                  <Link
                    href="/collections"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between py-3 px-3 text-sm font-semibold text-charcoal-800 hover:bg-gold-50/60 rounded-lg transition"
                  >
                    <span>Collections &amp; Lookbooks</span>
                    <ChevronRight className="w-4 h-4 text-charcoal-400" />
                  </Link>

                  <Link
                    href="/catalogue"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between py-3 px-3 text-sm font-semibold text-charcoal-800 hover:bg-gold-50/60 rounded-lg transition"
                  >
                    <div className="flex items-center gap-3">
                      <span>Product Catalogue</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-gold-100 text-gold-800 font-bold">
                        MOQ: 100 Pcs
                      </span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-charcoal-400" />
                  </Link>

                  <Link
                    href="/about"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between py-3 px-3 text-sm font-semibold text-charcoal-800 hover:bg-gold-50/60 rounded-lg transition"
                  >
                    <span>About Us</span>
                    <ChevronRight className="w-4 h-4 text-charcoal-400" />
                  </Link>

                  <Link
                    href="/manufacturing"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between py-3 px-3 text-sm font-semibold text-charcoal-800 hover:bg-gold-50/60 rounded-lg transition"
                  >
                    <span>Our Manufacturing</span>
                    <ChevronRight className="w-4 h-4 text-charcoal-400" />
                  </Link>

                  <Link
                    href="/wholesale-moq"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between py-3 px-3 text-sm font-semibold text-charcoal-800 hover:bg-gold-50/60 rounded-lg transition"
                  >
                    <span>Wholesale MOQ Policy</span>
                    <ChevronRight className="w-4 h-4 text-charcoal-400" />
                  </Link>

                  <Link
                    href="/contact"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between py-3 px-3 text-sm font-semibold text-charcoal-800 hover:bg-gold-50/60 rounded-lg transition"
                  >
                    <span>Contact &amp; Export Desk</span>
                    <ChevronRight className="w-4 h-4 text-charcoal-400" />
                  </Link>
                </nav>
              </div>

              {/* Drawer Bottom Actions: User Account & WhatsApp */}
              <div className="p-4 border-t border-charcoal-100 bg-charcoal-50/50 space-y-3">
                {/* Auth CTAs */}
                {!user ? (
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      href="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="py-2.5 text-center bg-white text-charcoal-900 border border-charcoal-300 rounded-lg text-xs font-semibold hover:bg-charcoal-100 transition shadow-xs"
                    >
                      Buyer Login
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setMobileMenuOpen(false)}
                      className="py-2.5 text-center bg-charcoal-900 text-white rounded-lg text-xs font-semibold hover:bg-gold-600 transition shadow-xs"
                    >
                      Register
                    </Link>
                  </div>
                ) : isApprovedBuyer ? (
                  <Link
                    href="/buyer/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full py-2.5 text-center bg-champagne-100 text-charcoal-900 border border-gold-300 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5"
                  >
                    <User className="w-4 h-4 text-gold-700" />
                    <span>Buyer Dashboard</span>
                  </Link>
                ) : isPendingBuyer ? (
                  <Link
                    href="/buyer/pending"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full py-2.5 text-center bg-amber-50 text-amber-900 border border-amber-300 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5"
                  >
                    <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
                    <span>Verification Pending</span>
                  </Link>
                ) : null}

                {/* Instant WhatsApp Desk Link */}
                <a
                  href="https://wa.me/919601193420?text=Hello%20iQueen%20Lifestyle,%20I%20am%20interested%20in%20wholesale%20Western%20wear%20export."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition shadow-xs"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>WhatsApp Wholesale Desk</span>
                </a>

                {/* Phone Call Button */}
                <a
                  href="tel:+919601193420"
                  className="w-full py-2 text-center text-xs text-charcoal-600 hover:text-charcoal-900 font-mono font-medium flex items-center justify-center gap-1.5"
                >
                  <Phone className="w-3.5 h-3.5 text-gold-600" />
                  <span>Call: +91 96011 93420</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
