'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { Home, Layers, ShoppingBag, MessageSquareText, User } from 'lucide-react';

const HIDDEN_ROUTE_PREFIXES = [
  '/admin',
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
];

export const MobileBottomNav: React.FC = () => {
  const pathname = usePathname();
  const { isApprovedBuyer, isPendingBuyer } = useAuth();
  const [keyboardOpen, setKeyboardOpen] = useState(false);

  // Hide bottom bar while a mobile form field is focused so the virtual keyboard never crowds inputs
  useEffect(() => {
    const handleFocusIn = (e: FocusEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const tag = target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable) {
        setKeyboardOpen(true);
      }
    };
    const handleFocusOut = () => {
      setTimeout(() => {
        const active = document.activeElement as HTMLElement | null;
        const tag = active?.tagName;
        if (!active || (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT' && !active.isContentEditable)) {
          setKeyboardOpen(false);
        }
      }, 120);
    };

    window.addEventListener('focusin', handleFocusIn);
    window.addEventListener('focusout', handleFocusOut);
    return () => {
      window.removeEventListener('focusin', handleFocusIn);
      window.removeEventListener('focusout', handleFocusOut);
    };
  }, []);

  if (
    HIDDEN_ROUTE_PREFIXES.some((prefix) => pathname === prefix || pathname?.startsWith(`${prefix}/`)) ||
    keyboardOpen
  ) {
    return null;
  }

  // Role-aware Account destination (never exposes /admin/* in public mobile nav)
  const accountHref = isApprovedBuyer
    ? '/buyer/dashboard'
    : isPendingBuyer
    ? '/buyer/pending'
    : '/login';

  const accountLabel = isPendingBuyer ? 'Pending' : 'Account';

  const navItems = [
    {
      label: 'Home',
      href: '/',
      icon: Home,
      active: pathname === '/',
      statusDot: null as 'amber' | 'emerald' | null,
    },
    {
      label: 'Collections',
      href: '/collections',
      icon: Layers,
      active: pathname === '/collections' || Boolean(pathname?.startsWith('/collections/')),
      statusDot: null,
    },
    {
      label: 'Catalogue',
      href: '/catalogue',
      icon: ShoppingBag,
      active: pathname === '/catalogue' || Boolean(pathname?.startsWith('/catalogue/')),
      statusDot: null,
    },
    {
      label: 'Enquiry',
      href: '/contact',
      icon: MessageSquareText,
      active: pathname === '/contact',
      statusDot: null,
    },
    {
      label: accountLabel,
      href: accountHref,
      icon: User,
      active: Boolean(pathname?.startsWith('/buyer')),
      statusDot: isApprovedBuyer ? ('emerald' as const) : isPendingBuyer ? ('amber' as const) : null,
    },
  ];

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-charcoal-200/90 shadow-[0_-8px_24px_rgba(17,17,17,0.06)] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-5 items-stretch max-w-xl mx-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              href={item.href}
              aria-current={item.active ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center min-h-[58px] py-1.5 px-1 transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C5A059] ${
                item.active
                  ? 'text-[#111111]'
                  : 'text-charcoal-500 hover:text-[#111111]'
              }`}
            >
              {/* Subtle Gold Top Active Indicator */}
              <span
                aria-hidden="true"
                className={`absolute top-0 w-7 h-[2px] rounded-full bg-[#C5A059] transition-opacity duration-200 ${
                  item.active ? 'opacity-100' : 'opacity-0'
                }`}
              />

              <span className="relative inline-flex items-center justify-center">
                <Icon
                  strokeWidth={item.active ? 2.1 : 1.75}
                  className={`w-[19px] h-[19px] transition-colors ${
                    item.active ? 'text-[#84652A]' : 'text-charcoal-500'
                  }`}
                />
                {item.statusDot && (
                  <span
                    className={`absolute -top-0.5 -right-1 w-2 h-2 rounded-full border border-white ${
                      item.statusDot === 'emerald' ? 'bg-emerald-500' : 'bg-amber-500'
                    }`}
                  />
                )}
              </span>

              <span
                className={`mt-1 text-[10px] leading-none tracking-wide truncate max-w-full ${
                  item.active ? 'font-semibold text-[#111111]' : 'font-medium text-charcoal-500'
                }`}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};
