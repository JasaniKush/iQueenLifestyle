'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Profile, Company } from '@/types/database';

interface AuthContextType {
  user: Profile | null;
  company: Company | null;
  isLoading: boolean;
  loginAs: (email: string, password?: string) => Promise<{ success: boolean; error?: string }>;
  adminLogin: (mobile: string, password: string) => Promise<{ success: boolean; error?: string }>;
  adminChangePassword: (currentPassword: string, newPassword: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  isAdmin: boolean;
  isOwnerAdmin: boolean;
  isApprovedBuyer: boolean;
  isPendingBuyer: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  company: null,
  isLoading: true,
  loginAs: async () => ({ success: false }),
  adminLogin: async () => ({ success: false }),
  adminChangePassword: async () => ({ success: false }),
  logout: async () => { },
  refreshUser: async () => { },
  isAdmin: false,
  isOwnerAdmin: false,
  isApprovedBuyer: false,
  isPendingBuyer: false,
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<Profile | null>(null);
  const [company, setCompany] = useState<Company | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Authenticate session via secure httpOnly cookie on startup
  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/auth/me');
      if (res.ok) {
        const data = await res.json();
        setUser(data.profile || null);
        setCompany(data.company || null);
      } else {
        setUser(null);
        setCompany(null);
      }
    } catch (err) {
      console.error('Auth verification error:', err);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  const loginAs = async (email: string, password?: string) => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (res.ok && data.profile) {
        setUser(data.profile);
        setCompany(data.company || null);
        return { success: true };
      } else {
        return { success: false, error: data.error || 'Authentication failed' };
      }
    } catch (err: any) {
      return { success: false, error: err.message || 'An error occurred during sign-in' };
    } finally {
      setIsLoading(false);
    }
  };

  const adminLogin = async (mobile: string, password: string) => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/auth/admin-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile, password }),
      });
      const data = await res.json();
      if (res.ok && data.profile) {
        setUser(data.profile);
        setCompany(null);
        return { success: true };
      } else {
        return { success: false, error: data.error || 'Administrator login failed' };
      }
    } catch (err: any) {
      return { success: false, error: err.message || 'An error occurred during administrator sign-in' };
    } finally {
      setIsLoading(false);
    }
  };

  const adminChangePassword = async (currentPassword: string, newPassword: string) => {
    try {
      const res = await fetch('/api/admin/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        return { success: true };
      } else {
        return { success: false, error: data.error || 'Failed to change password' };
      }
    } catch (err: any) {
      return { success: false, error: err.message || 'An error occurred during password change' };
    }
  };

  const logout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // Ignore network errors on logout
    } finally {
      setUser(null);
      setCompany(null);
    }
  };

  const refreshUser = async () => {
    await fetchUserData();
  };

  const isAdmin = user?.role === 'admin';
  const isOwnerAdmin = Boolean(user?.role === 'admin' && user?.is_owner);
  const isApprovedBuyer = user?.role === 'buyer' && user.status === 'approved';
  const isPendingBuyer = user?.role === 'buyer' && user.status === 'pending';

  return (
    <AuthContext.Provider
      value={{
        user,
        company,
        isLoading,
        loginAs,
        adminLogin,
        adminChangePassword,
        logout,
        refreshUser,
        isAdmin,
        isOwnerAdmin,
        isApprovedBuyer,
        isPendingBuyer,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
