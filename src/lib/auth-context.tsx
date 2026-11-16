'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Profile, Company } from '@/types/database';

interface AuthContextType {
  user: Profile | null;
  company: Company | null;
  isLoading: boolean;
  loginAs: (email: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  isAdmin: boolean;
  isApprovedBuyer: boolean;
  isPendingBuyer: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  company: null,
  isLoading: true,
  loginAs: async () => ({ success: false }),
  logout: () => {},
  refreshUser: async () => {},
  isAdmin: false,
  isApprovedBuyer: false,
  isPendingBuyer: false,
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<Profile | null>(null);
  const [company, setCompany] = useState<Company | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load active session from localStorage or default to approved wholesale buyer for seamless viewing
  useEffect(() => {
    const savedEmail = localStorage.getItem('iqueen_auth_email');
    if (savedEmail) {
      fetchUserData(savedEmail);
    } else {
      // Default to guest/unauthenticated on first load
      setIsLoading(false);
    }
  }, []);

  const fetchUserData = async (email: string) => {
    try {
      setIsLoading(true);
      const res = await fetch(`/api/auth/me?email=${encodeURIComponent(email)}`);
      if (res.ok) {
        const data = await res.json();
        setUser(data.profile);
        setCompany(data.company || null);
        localStorage.setItem('iqueen_auth_email', email);
      } else {
        localStorage.removeItem('iqueen_auth_email');
        setUser(null);
        setCompany(null);
      }
    } catch (err) {
      console.error('Auth error:', err);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  const loginAs = async (email: string) => {
    try {
      setIsLoading(true);
      const res = await fetch(`/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok && data.profile) {
        setUser(data.profile);
        setCompany(data.company || null);
        localStorage.setItem('iqueen_auth_email', data.profile.email);
        return { success: true };
      } else {
        return { success: false, error: data.error || 'Authentication failed' };
      }
    } catch (err: any) {
      return { success: false, error: err.message };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('iqueen_auth_email');
    setUser(null);
    setCompany(null);
  };

  const refreshUser = async () => {
    if (user?.email) {
      await fetchUserData(user.email);
    }
  };

  const isAdmin = user?.role === 'admin';
  const isApprovedBuyer = user?.role === 'buyer' && user.status === 'approved';
  const isPendingBuyer = user?.role === 'buyer' && user.status === 'pending';

  return (
    <AuthContext.Provider
      value={{
        user,
        company,
        isLoading,
        loginAs,
        logout,
        refreshUser,
        isAdmin,
        isApprovedBuyer,
        isPendingBuyer,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
