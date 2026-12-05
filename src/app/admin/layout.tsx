'use client';

import React, { useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { Shield, Lock } from 'lucide-react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAdmin, isLoading, refreshUser } = useAuth();
  const lastPingRef = useRef<number>(0);

  const isLoginPage = pathname === '/admin/login';

  useEffect(() => {
    // If not on login page, enforce administrator role verification
    if (!isLoginPage && !isLoading) {
      if (!user || user.role !== 'admin' || !isAdmin) {
        router.replace('/admin/login');
      }
    }
  }, [isLoginPage, isLoading, user, isAdmin, router]);

  // Throttled admin session activity heartbeat (every 2 minutes while tab is visible).
  // Updates last_activity_at on the server without falsely logging browser close as explicit logout.
  useEffect(() => {
    if (isLoginPage || !user || !isAdmin) return;

    const sendHeartbeat = async () => {
      if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return;
      const now = Date.now();
      if (now - lastPingRef.current < 90_000) return;
      lastPingRef.current = now;
      try {
        const res = await fetch('/api/auth/heartbeat', { method: 'POST' });
        if (res.status === 401) {
          await refreshUser();
        }
      } catch {
        // Ignore transient network errors
      }
    };

    sendHeartbeat();
    const interval = setInterval(sendHeartbeat, 120_000);
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        sendHeartbeat();
      }
    };
    document.addEventListener('visibilitychange', onVisible);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [isLoginPage, user, isAdmin, refreshUser]);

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
