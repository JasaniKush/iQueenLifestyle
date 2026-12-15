'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import {
  LayoutDashboard,
  Sparkles,
  ShoppingBag,
  Layers,
  Tags,
  Image as ImageIcon,
  Users,
  FileText,
  FileDown,
  Settings,
  Shield,
  LogOut,
  User,
  Activity,
} from 'lucide-react';

export const AdminNav: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isOwnerAdmin, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    window.location.href = '/admin/login';
  };

  const links = [
    { label: 'Overview', href: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'AI Upload Engine', href: '/admin/uploads', icon: Sparkles },
    { label: 'Products', href: '/admin/products', icon: ShoppingBag },
    { label: 'Categories', href: '/admin/categories', icon: Tags },
    { label: 'Collections', href: '/admin/collections', icon: Layers },
    { label: 'Hero Slider', href: '/admin/hero-slider', icon: ImageIcon },
    { label: 'Buyers', href: '/admin/buyers', icon: Users },
    { label: 'Enquiries (RFQ)', href: '/admin/enquiries', icon: FileText },
    { label: 'PDF Generator', href: '/admin/pdf-generator', icon: FileDown },
    ...(isOwnerAdmin
      ? [{ label: 'Activity Logs', href: '/admin/activity-logs', icon: Activity }]
      : []),
    { label: 'Settings', href: '/admin/settings', icon: Settings },
  ];

  return (
    <div className="bg-charcoal-900 text-white border-b border-charcoal-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 gap-4 overflow-x-auto">
          <div className="flex items-center space-x-1 sm:space-x-2 shrink-0">
            <div className="flex items-center gap-1.5 px-3 py-1 bg-gold-500/10 border border-gold-500/30 rounded text-gold-400 text-xs font-bold mr-2">
              <Shield className="w-3.5 h-3.5" />
              <span>ADMIN</span>
            </div>

            {links.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href || (link.href !== '/admin/dashboard' && pathname.startsWith(link.href));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium whitespace-nowrap transition ${
                    isActive
                      ? 'bg-gold-500 text-charcoal-950 font-bold shadow-xs'
                      : 'text-charcoal-300 hover:text-white hover:bg-charcoal-800'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </div>

          {/* Current Admin Identity & Sign Out */}
          <div className="flex items-center gap-3 shrink-0 ml-auto">
            {user && (
              <div className="hidden md:flex items-center gap-1.5 text-xs text-charcoal-300">
                <User className="w-3.5 h-3.5 text-gold-400" />
                <span className="font-semibold text-white">{user.full_name?.split(' ')[0] || 'Admin'}</span>
              </div>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold bg-charcoal-800 hover:bg-red-950/80 hover:text-red-300 border border-charcoal-700 hover:border-red-500/40 text-charcoal-300 transition cursor-pointer"
              title="Sign out of Administrator Portal"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
