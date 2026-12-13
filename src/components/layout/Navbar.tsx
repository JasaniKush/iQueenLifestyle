'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { useRfq } from '@/lib/rfq-context';
import {
  ShoppingBag,
  User,
  Shield,
  Menu,
  X,
  ArrowRight,
  Search,
  Phone,
  MessageSquare,
  ChevronRight,
} from 'lucide-react';

const NAV_LINKS = [
  { label: 'Collections', href: '/collections' },
  { label: 'Catalogue', href: '/catalogue' },
  { label: 'About Us', href: '/about' },
  { label: 'Manufacturing', href: '/manufacturing' },
  { label: 'Contact & Export', href: '/contact' },
];

export const Navbar: React.FC = () => {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAdmin, isApprovedBuyer, isPendingBuyer } = useAuth();
  const { totalUnits, openCart } = useRfq();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isScrolled, setIsScrolled] = useState(false);
  const [isNavbarVisible, setIsNavbarVisible] = useState(true);
  const lastScrollYRef = useRef(0);
  const tickingRef = useRef(false);

  const isHomepage = pathname === '/';

  // Smart scroll-direction auto-hide + glass opacity transition
  useEffect(() => {
    lastScrollYRef.current = window.scrollY;

    const updateOnScroll = () => {
      const currentY = Math.max(0, window.scrollY);
      setIsScrolled(currentY > 24);

      if (currentY <= 24 || mobileMenuOpen || mobileSearchOpen) {
        setIsNavbarVisible(true);
        lastScrollYRef.current = currentY;
        tickingRef.current = false;
        return;
      }

      const delta = currentY - lastScrollYRef.current;
      // Ignore small trackpad/touch micro-movements (< 8px) to prevent flickering
      if (Math.abs(delta) >= 8) {
        if (delta > 0 && currentY > 80) {
          setIsNavbarVisible(false);
        } else if (delta < 0) {
          setIsNavbarVisible(true);
        }
        lastScrollYRef.current = currentY;
      }

      tickingRef.current = false;
    };

    const handleScroll = () => {
      if (!tickingRef.current) {
        tickingRef.current = true;
        window.requestAnimationFrame(updateOnScroll);
      }
    };

    updateOnScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [mobileMenuOpen, mobileSearchOpen]);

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

  const isActiveRoute = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname?.startsWith(`${href}/`);
  };

  return (
    <>
      <header
        className={`${
          isHomepage ? 'fixed top-0 inset-x-0' : 'sticky top-0 pb-2'
        } z-40 pointer-events-none px-3 sm:px-6 lg:px-8 pt-3 sm:pt-4 transition-transform duration-300 ease-out will-change-transform ${
          isNavbarVisible || mobileMenuOpen || mobileSearchOpen
            ? 'translate-y-0'
            : '-translate-y-[120%]'
        }`}
      >
        {/* Floating Transparent Charcoal Glass Capsule */}
        <div
          className={`pointer-events-auto max-w-7xl mx-auto rounded-full border transition-all duration-300 ease-out ${
            isScrolled
              ? 'bg-[#111111]/78 backdrop-blur-xl border-white/20 shadow-[0_12px_40px_rgba(0,0,0,0.38)]'
              : 'bg-[#111111]/45 backdrop-blur-md border-white/15 shadow-[0_8px_32px_rgba(0,0,0,0.22)]'
          }`}
        >
          <div className="px-3.5 sm:px-5 lg:px-6">
            <div className="flex items-center justify-between h-14 sm:h-16 lg:h-[68px] gap-3">
              {/* LEFT: Existing iQueen Lifestyle Logo */}
              <div className="flex items-center shrink-0">
                <Link
                  href="/"
                  className="group flex items-center rounded-full bg-white/90 backdrop-blur-sm px-2.5 sm:px-3 py-1 border border-white/50 shadow-xs transition hover:bg-white"
                >
                  <Image
                    src="/iqueen-header-logo-light-removebg-preview.png"
                    alt="iQueen Lifestyle — Fashion Export Global"
                    width={875}
                    height={285}
                    priority
                    className="h-7 sm:h-8 lg:h-9 w-auto object-contain transition-opacity group-hover:opacity-90"
                  />
                </Link>
              </div>

              {/* CENTER: Desktop Navigation */}
              <nav className="hidden lg:flex items-center gap-5 xl:gap-7">
                {NAV_LINKS.map((item) => {
                  const active = isActiveRoute(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`relative py-1 text-xs xl:text-[13px] font-medium tracking-wider uppercase whitespace-nowrap transition-colors duration-200 after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[1.5px] after:bg-[#C5A059] after:rounded-full after:transition-transform after:duration-200 ${
                        active
                          ? 'text-[#C5A059] after:scale-x-100'
                          : 'text-white/90 hover:text-[#C5A059] after:scale-x-0 hover:after:scale-x-100'
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </nav>

              {/* RIGHT: Search (mobile), RFQ Cart, Auth & Mobile Menu */}
              <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
                {/* Mobile Search Toggle Button (< 1024px) */}
                <button
                  type="button"
                  onClick={() => setMobileSearchOpen(!mobileSearchOpen)}
                  aria-label="Search garments"
                  className="lg:hidden p-2 text-white/90 hover:text-[#C5A059] hover:bg-white/10 rounded-full transition cursor-pointer"
                >
                  <Search className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>

                {/* RFQ Enquiry Drawer Button (with Live Badge) */}
                <button
                  type="button"
                  onClick={() => openCart()}
                  className="relative p-2 text-white/90 hover:text-[#C5A059] transition rounded-full hover:bg-white/10 border border-transparent hover:border-white/15 cursor-pointer flex items-center justify-center"
                  title="Wholesale RFQ Cart"
                  aria-label="Shopping Cart"
                >
                  <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
                  {totalUnits > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-5 h-5 rounded-full bg-[#C5A059] text-[#0A0A0A] text-[10px] font-bold flex items-center justify-center shadow-xs border border-[#0A0A0A] leading-none">
                      {totalUnits > 99 ? '99+' : totalUnits}
                    </span>
                  )}
                </button>

                {/* Desktop User Account / Wholesale Access Buttons (Hidden on mobile) */}
                <div className="hidden lg:flex items-center gap-2.5">
                  {isAdmin ? (
                    <Link
                      href="/admin/dashboard"
                      className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider px-3.5 py-2 bg-white/10 text-[#C5A059] hover:bg-white/15 rounded-full border border-[#C5A059]/45 transition whitespace-nowrap"
                    >
                      <Shield className="w-3.5 h-3.5 text-[#C5A059]" />
                      <span>Admin Panel</span>
                    </Link>
                  ) : isApprovedBuyer ? (
                    <Link
                      href="/buyer/dashboard"
                      className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider px-3.5 py-2 bg-[#C5A059]/20 text-white hover:bg-[#C5A059] hover:text-[#0A0A0A] rounded-full border border-[#C5A059]/50 transition whitespace-nowrap"
                    >
                      <User className="w-3.5 h-3.5 text-[#C5A059]" />
                      <span>Buyer Portal</span>
                    </Link>
                  ) : isPendingBuyer ? (
                    <Link
                      href="/buyer/pending"
                      className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider px-3.5 py-2 bg-amber-500/20 text-amber-200 hover:bg-amber-500/30 rounded-full border border-amber-400/40 transition whitespace-nowrap"
                    >
                      <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                      <span>Pending Verification</span>
                    </Link>
                  ) : (
                    <div className="flex items-center gap-2">
                      <Link
                        href="/login"
                        className={`text-xs xl:text-[13px] font-medium uppercase tracking-wider px-3 py-1.5 rounded-full transition whitespace-nowrap ${
                          isActiveRoute('/login')
                            ? 'text-[#C5A059]'
                            : 'text-white/90 hover:text-[#C5A059]'
                        }`}
                      >
                        Log In
                      </Link>
                      <Link
                        href="/register"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider px-4 py-2 bg-[#C5A059] hover:bg-[#84652A] text-[#0A0A0A] hover:text-white rounded-full transition duration-200 shadow-xs whitespace-nowrap"
                      >
                        <span>Wholesale Access</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  )}
                </div>

                {/* Mobile Hamburger Menu Button (< 1024px) */}
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  aria-label="Open Navigation Menu"
                  className="lg:hidden p-2 text-white hover:text-[#C5A059] hover:bg-white/10 rounded-full transition cursor-pointer"
                >
                  <Menu className="w-5 h-5 sm:w-6 sm:h-6" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Quick Search Bar (Glass Dropdown on Search icon tap) */}
        {mobileSearchOpen && (
          <div className="pointer-events-auto lg:hidden max-w-7xl mx-auto mt-2 rounded-2xl bg-[#111111]/88 backdrop-blur-xl border border-white/15 px-3.5 py-2.5 shadow-[0_12px_32px_rgba(0,0,0,0.4)] animate-in slide-in-from-top-2 duration-200">
            <form onSubmit={handleMobileSearch} className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-white/50 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search silhouettes, fabrics, SKU..."
                  className="w-full pl-9 pr-3 py-2 text-xs text-white placeholder:text-white/50 border border-white/15 rounded-full focus:outline-none focus:border-[#C5A059] bg-white/10"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 bg-[#C5A059] text-[#0A0A0A] text-xs font-semibold rounded-full hover:bg-[#84652A] hover:text-white transition"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setMobileSearchOpen(false)}
                aria-label="Close search"
                className="p-1.5 text-white/60 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}
      </header>

      {/* Glassmorphism Mobile Navigation Drawer (< 1024px) */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden overflow-hidden">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-[#0A0A0A]/65 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />

          {/* Glass Drawer Panel */}
          <div className="fixed inset-y-0 right-0 max-w-full flex pl-8">
            <div className="w-screen max-w-sm bg-[#111111]/90 backdrop-blur-2xl border-l border-white/15 text-white shadow-2xl flex flex-col justify-between overflow-y-auto animate-in slide-in-from-right duration-300">
              {/* Drawer Top Header */}
              <div>
                <div className="p-4 border-b border-white/10 flex items-center justify-between">
                  <Link
                    href="/"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center rounded-full bg-white/95 px-2.5 py-1 border border-white/40"
                  >
                    <Image
                      src="/iqueen-header-logo-light-removebg-preview.png"
                      alt="iQueen Lifestyle"
                      width={875}
                      height={285}
                      className="h-8 w-auto object-contain"
                    />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    aria-label="Close menu"
                    className="p-2 text-white/75 hover:text-[#C5A059] rounded-full hover:bg-white/10 transition cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Navigation Links */}
                <nav className="p-4 space-y-1.5">
                  <Link
                    href="/"
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center justify-between py-3 px-3.5 text-sm font-medium tracking-wide rounded-xl transition ${
                      isActiveRoute('/')
                        ? 'bg-[#C5A059]/15 text-[#C5A059] border border-[#C5A059]/30'
                        : 'text-white/90 hover:bg-white/10 hover:text-[#C5A059]'
                    }`}
                  >
                    <span>Home</span>
                    <ChevronRight className="w-4 h-4 opacity-60" />
                  </Link>

                  {NAV_LINKS.map((item) => {
                    const active = isActiveRoute(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`flex items-center justify-between py-3 px-3.5 text-sm font-medium tracking-wide rounded-xl transition ${
                          active
                            ? 'bg-[#C5A059]/15 text-[#C5A059] border border-[#C5A059]/30'
                            : 'text-white/90 hover:bg-white/10 hover:text-[#C5A059]'
                        }`}
                      >
                        <span>{item.label}</span>
                        <ChevronRight className="w-4 h-4 opacity-60" />
                      </Link>
                    );
                  })}

                  <Link
                    href="/wholesale-moq"
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center justify-between py-3 px-3.5 text-sm font-medium tracking-wide rounded-xl transition ${
                      isActiveRoute('/wholesale-moq')
                        ? 'bg-[#C5A059]/15 text-[#C5A059] border border-[#C5A059]/30'
                        : 'text-white/90 hover:bg-white/10 hover:text-[#C5A059]'
                    }`}
                  >
                    <span>Wholesale MOQ Policy</span>
                    <ChevronRight className="w-4 h-4 opacity-60" />
                  </Link>
                </nav>
              </div>

              {/* Drawer Bottom Actions: User Account & WhatsApp */}
              <div className="p-4 border-t border-white/10 bg-[#0A0A0A]/50 space-y-3">
                {/* Auth CTAs */}
                {!user ? (
                  <div className="grid grid-cols-2 gap-2.5">
                    <Link
                      href="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="py-2.5 text-center bg-white/10 text-white border border-white/20 rounded-full text-xs font-semibold hover:bg-white/15 hover:text-[#C5A059] transition"
                    >
                      Log In
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setMobileMenuOpen(false)}
                      className="py-2.5 text-center bg-[#C5A059] text-[#0A0A0A] rounded-full text-xs font-semibold hover:bg-[#84652A] hover:text-white transition"
                    >
                      Wholesale Access
                    </Link>
                  </div>
                ) : isAdmin ? (
                  <Link
                    href="/admin/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full py-2.5 text-center bg-white/10 text-[#C5A059] border border-[#C5A059]/40 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5"
                  >
                    <Shield className="w-4 h-4" />
                    <span>Admin Panel</span>
                  </Link>
                ) : isApprovedBuyer ? (
                  <Link
                    href="/buyer/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full py-2.5 text-center bg-[#C5A059]/20 text-white border border-[#C5A059]/45 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5"
                  >
                    <User className="w-4 h-4 text-[#C5A059]" />
                    <span>Buyer Portal</span>
                  </Link>
                ) : isPendingBuyer ? (
                  <Link
                    href="/buyer/pending"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full py-2.5 text-center bg-amber-500/20 text-amber-200 border border-amber-400/40 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5"
                  >
                    <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                    <span>Verification Pending</span>
                  </Link>
                ) : null}

                {/* Instant WhatsApp Desk Link */}
                <a
                  href="https://wa.me/919601193420?text=Hello%20iQueen%20Lifestyle,%20I%20am%20interested%20in%20wholesale%20Western%20wear%20export."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 bg-emerald-600/90 hover:bg-emerald-600 text-white rounded-full text-xs font-semibold flex items-center justify-center gap-2 transition"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>WhatsApp Wholesale Desk</span>
                </a>

                {/* Phone Call Button */}
                <a
                  href="tel:+919601193420"
                  className="w-full py-2 text-center text-xs text-white/75 hover:text-[#C5A059] font-mono font-medium flex items-center justify-center gap-1.5"
                >
                  <Phone className="w-3.5 h-3.5 text-[#C5A059]" />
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
