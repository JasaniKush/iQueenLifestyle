'use client';

import React, { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { Shield, Lock } from 'lucide-react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAdmin, isLoading } = useAuth();

  const isLoginPage = pathname === '/admin/login';

  useEffect(() => {
    // If not on login page, enforce administrator role verification
    if (!isLoginPage && !isLoading) {
      if (!user || user.role !== 'admin' || !isAdmin) {
        router.replace('/admin/login');
      }
    }
  }, [isLoginPage, isLoading, user, isAdmin, router]);

  // Login page renders without admin verification wrapper
  if (isLoginPage) {
    return <>{children}</>;
  }

  // Show secure loader while verifying admin credentials
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0d0f12] text-white flex flex-col items-center justify-center p-4">
        <div className="w-10 h-10 border-2 border-gold-500 border-t-transparent rounded-full animate-spin mb-4" />
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-gold-400">
          <Shield className="w-4 h-4" />
          <span>Verifying Administrator Authorization...</span>
        </div>
      </div>
    );
  }

  // If not admin, block rendering while redirecting
  if (!user || user.role !== 'admin' || !isAdmin) {
    return (
      <div className="min-h-screen bg-[#0d0f12] text-white flex flex-col items-center justify-center p-4">
        <div className="p-6 max-w-md w-full bg-charcoal-900 border border-red-500/40 rounded-xl text-center space-y-3 shadow-2xl">
          <div className="w-12 h-12 bg-red-950/80 text-red-400 rounded-full flex items-center justify-center mx-auto border border-red-500/30">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="font-serif text-lg font-bold text-white">Administrator Access Required</h2>
          <p className="text-xs text-charcoal-400 leading-relaxed">
            This area is restricted to pre-authorized administrators. Redirecting to administrator sign-in gate...
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
