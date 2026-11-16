'use client';

import React, { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { UserCheck, Shield, Clock, Eye, Check, X } from 'lucide-react';

export const RoleSwitcherModal: React.FC = () => {
  const { user, loginAs, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  const personas = [
    {
      role: 'Administrator',
      email: 'admin@iqueenlifestyle.com',
      badge: 'Full Admin Privileges',
      icon: Shield,
      desc: 'Access AI catalogue upload, product review engine, buyer approvals, enquiry CRM & PDF generator.',
      color: 'border-gold-500 bg-gold-50/40 text-gold-900',
    },
    {
      role: 'Approved Wholesale Buyer',
      email: 'elena@nordicvogue.se',
      badge: 'Elena Lindqvist (Nordic Vogue, Sweden)',
      icon: UserCheck,
      desc: 'Verified European distributor. Full catalogue access, exact garment measurements & bulk RFQ submission.',
      color: 'border-emerald-500 bg-emerald-50/40 text-emerald-900',
    },
    {
      role: 'Pending Buyer',
      email: 'sarah@velvethorizon.com',
      badge: 'Sarah Jenkins (Velvet Horizon, USA)',
      icon: Clock,
      desc: 'Application pending admin verification. Tests access gate and restricted catalogue view.',
      color: 'border-amber-500 bg-amber-50/40 text-amber-900',
    },
  ];

  return (
    <>
      <div className="bg-charcoal-900 text-white text-xs py-1.5 px-4 flex items-center justify-between border-b border-charcoal-800">
        <div className="flex items-center gap-3">
          <span className="inline-block w-2 h-2 rounded-full bg-gold-400 animate-pulse" />
          <span className="font-medium tracking-wide">
            CURRENT SESSION:
          </span>
          <span className="font-semibold text-gold-300">
            {user ? `${user.full_name} (${user.role.toUpperCase()} • ${user.status})` : 'Public Visitor (Unauthenticated)'}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsOpen(true)}
            className="text-[11px] bg-gold-500/20 hover:bg-gold-500 text-gold-300 hover:text-charcoal-900 px-2.5 py-0.5 rounded transition border border-gold-500/40 font-medium"
          >
            Switch Persona / Test Roles
          </button>
          {user && (
            <button
              onClick={() => logout()}
              className="text-charcoal-400 hover:text-white transition"
            >
              Sign Out
            </button>
          )}
        </div>
      </div>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-lg shadow-2xl max-w-lg w-full border border-gold-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-5 border-b border-charcoal-100 flex items-center justify-between bg-champagne-50/50">
              <div>
                <h3 className="font-serif text-xl font-bold text-charcoal-900">
                  Role & Persona Switcher
                </h3>
                <p className="text-xs text-charcoal-500">
                  Switch instantly to test different permission levels and workflows
                </p>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="text-charcoal-400 hover:text-charcoal-900 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-3">
              {personas.map((p) => {
                const Icon = p.icon;
                const isSelected = user?.email === p.email;
                return (
                  <button
                    key={p.email}
                    onClick={async () => {
                      await loginAs(p.email);
                      setIsOpen(false);
                    }}
                    className={`w-full text-left p-3.5 rounded-md border transition flex items-start gap-3 ${
                      isSelected
                        ? 'border-gold-500 bg-gold-50/50 shadow-sm ring-1 ring-gold-500'
                        : 'border-charcoal-200 hover:border-gold-300 hover:bg-champagne-50/30'
                    }`}
                  >
                    <div className="p-2 rounded bg-white border border-charcoal-100 shadow-xs mt-0.5">
                      <Icon className="w-4 h-4 text-gold-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-sm text-charcoal-900">
                          {p.role}
                        </span>
                        {isSelected && (
                          <span className="text-[10px] bg-gold-500 text-charcoal-950 font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                            <Check className="w-3 h-3" /> Active
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-mono text-gold-700 font-medium">
                        {p.badge}
                      </p>
                      <p className="text-xs text-charcoal-500 mt-1">
                        {p.desc}
                      </p>
                    </div>
                  </button>
                );
              })}

              <button
                onClick={() => {
                  logout();
                  setIsOpen(false);
                }}
                className={`w-full text-left p-3 rounded-md border transition flex items-center gap-3 ${
                  !user
                    ? 'border-charcoal-400 bg-charcoal-50 font-medium'
                    : 'border-charcoal-200 hover:bg-charcoal-50'
                }`}
              >
                <Eye className="w-4 h-4 text-charcoal-500 ml-2" />
                <div>
                  <div className="text-sm font-semibold text-charcoal-800">
                    Public Unauthenticated Visitor
                  </div>
                  <div className="text-xs text-charcoal-500">
                    Inspect public website, company manufacturing page, and gated catalogue teasers.
                  </div>
                </div>
              </button>
            </div>

            <div className="p-4 bg-charcoal-50 border-t border-charcoal-100 flex justify-end">
              <button
                onClick={() => setIsOpen(false)}
                className="text-xs font-semibold px-4 py-2 bg-charcoal-900 text-white hover:bg-charcoal-800 rounded transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
