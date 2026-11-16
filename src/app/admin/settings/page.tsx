'use client';

import React, { useState, useEffect } from 'react';
import { AdminNav } from '@/components/layout/AdminNav';
import { SiteSettings } from '@/types/database';
import { initialSiteSettings } from '@/lib/sample-data';
import { Settings, Save, CheckCircle, Globe, Shield } from 'lucide-react';

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<SiteSettings>(initialSiteSettings);
  const [saved, setSaved] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6 pb-20">
      <AdminNav />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 pt-4">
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
                Default Minimum Order Quantity (MOQ per style)
              </label>
              <input
                type="number"
                min="10"
                value={settings.min_order_quantity_default}
                onChange={(e) => setSettings({ ...settings, min_order_quantity_default: parseInt(e.target.value) || 50 })}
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
                Section 15 Architecture: USD, EUR, GBP, INR ready without DB redesign.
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
      </div>
    </div>
  );
}
