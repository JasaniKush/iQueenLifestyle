'use client';

import React, { useState, useEffect } from 'react';
import { AdminNav } from '@/components/layout/AdminNav';
import { SiteSettings } from '@/types/database';
import { initialSiteSettings } from '@/lib/sample-data';
import { useAuth } from '@/lib/auth-context';
import { Settings, Save, CheckCircle, Globe, Shield, Lock, Key, AlertTriangle } from 'lucide-react';

export default function AdminSettingsPage() {
  const { user, adminChangePassword } = useAuth();
  const [settings, setSettings] = useState<SiteSettings>(initialSiteSettings);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const res = await fetch('/api/admin/settings');
        if (res.ok) {
          const data = await res.json();
          if (data.settings) {
            setSettings({
              ...initialSiteSettings,
              ...data.settings,
            });
          }
        }
      } catch (err) {
        console.error('Failed to load site settings:', err);
      }
    };
    loadSettings();
  }, []);

  // Password change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      if (res.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      } else {
        const data = await res.json().catch(() => ({}));
        alert(data.error || 'Failed to save settings.');
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(null);

    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirmation do not match.');
      return;
    }

    if (newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters long.');
      return;
    }

    setPasswordLoading(true);
    const res = await adminChangePassword(currentPassword, newPassword);
    setPasswordLoading(false);

    if (res.success) {
      setPasswordSuccess('Your administrator password has been updated and securely hashed.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setPasswordSuccess(null), 5000);
    } else {
      setPasswordError(res.error || 'Failed to update password.');
    }
  };

  return (
    <div className="space-y-6 pb-20">
      <AdminNav />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 pt-4">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest3 text-gold-700">
            System Configuration
          </span>
          <h1 className="font-serif text-3xl font-bold text-charcoal-900">
            Company & Export Platform Settings
          </h1>
          <p className="text-xs text-charcoal-600 max-w-xl mt-1">
            Configure export headquarters, WhatsApp contact desk, default MOQ thresholds, and multi-currency readiness.
          </p>
        </div>

        {saved && (
          <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-lg text-xs font-semibold text-emerald-800 flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-600" />
            <span>Settings saved and updated successfully across the platform.</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white p-8 rounded-xl border border-charcoal-200 shadow-luxury space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                Company Name *
              </label>
              <input
                type="text"
                required
                value={settings.company_name}
                onChange={(e) => setSettings({ ...settings, company_name: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                Brand Tagline *
              </label>
              <input
                type="text"
                required
                value={settings.brand_tagline}
                onChange={(e) => setSettings({ ...settings, brand_tagline: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                Wholesale Inquiry Email *
              </label>
              <input
                type="email"
                required
                value={settings.contact_email}
                onChange={(e) => setSettings({ ...settings, contact_email: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                Export Desk Phone & WhatsApp *
              </label>
              <input
                type="text"
                required
                value={settings.whatsapp_number}
                onChange={(e) => setSettings({ ...settings, whatsapp_number: e.target.value, contact_phone: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-charcoal-800 mb-1">
              Manufacturing & Export Headquarters Address *
            </label>
            <textarea
              rows={2}
              required
              value={settings.export_address}
              onChange={(e) => setSettings({ ...settings, export_address: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                Default Minimum Order Quantity (Combined Cart MOQ)
              </label>
              <input
                type="number"
                min="10"
                value={settings.min_order_quantity_default}
                onChange={(e) => setSettings({ ...settings, min_order_quantity_default: parseInt(e.target.value) || 100 })}
                className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                Supported Trade Currencies (Future Pricing Architecture)
              </label>
              <input
                type="text"
                disabled
                value={settings.supported_currencies.join(', ')}
                className="w-full px-3 py-2 text-xs border border-charcoal-200 bg-charcoal-50 rounded text-charcoal-600 font-mono"
              />
              <span className="text-[10px] text-charcoal-400 mt-1 block">
                USD, EUR, GBP, INR ready without DB redesign.
              </span>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="px-6 py-3 bg-charcoal-900 hover:bg-gold-600 text-white font-bold text-xs uppercase tracking-widest rounded transition flex items-center gap-2 shadow-sm"
            >
              <Save className="w-4 h-4" />
              <span>Save System Settings</span>
            </button>
          </div>
        </form>

        {/* Dedicated Administrator Password Management */}
        <div className="bg-white p-8 rounded-xl border border-charcoal-200 shadow-luxury space-y-6">
          <div className="flex items-start justify-between border-b border-charcoal-100 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-gold-600" />
                <h2 className="font-serif text-xl font-bold text-charcoal-900">
                  Administrator Password Management
                </h2>
              </div>
              <p className="text-xs text-charcoal-500 mt-1">
                Active Session: <strong className="text-charcoal-800">{user?.full_name || 'Administrator'}</strong> ({user?.phone || 'Authorized Account'})
              </p>
            </div>
            <div className="px-2.5 py-1 bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-bold uppercase rounded tracking-wider">
              Scrypt Hashed
            </div>
          </div>

          {passwordSuccess && (
            <div className="p-3.5 bg-emerald-50 border border-emerald-300 rounded-lg text-xs font-semibold text-emerald-800 flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span>{passwordSuccess}</span>
            </div>
          )}

          {passwordError && (
            <div className="p-3.5 bg-red-50 border border-red-300 rounded-lg text-xs font-semibold text-red-800 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0" />
              <span>{passwordError}</span>
            </div>
          )}

          <form onSubmit={handlePasswordChange} className="space-y-4 max-w-lg">
            <div>
              <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                Current Password *
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter your current admin password"
                className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                New Custom Password *
              </label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 8 characters with upper, lower, number, special"
                className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 font-mono"
              />
              <p className="text-[10px] text-charcoal-400 mt-1">
                Requires uppercase, lowercase, digit, and special character.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                Confirm New Password *
              </label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-type new password"
                className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 font-mono"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={passwordLoading}
                className="px-6 py-2.5 bg-gold-600 hover:bg-gold-700 text-white font-bold text-xs uppercase tracking-widest rounded transition flex items-center gap-2 shadow-sm disabled:opacity-50"
              >
                <Key className="w-3.5 h-3.5" />
                <span>{passwordLoading ? 'Updating Password...' : 'Update Admin Password'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
