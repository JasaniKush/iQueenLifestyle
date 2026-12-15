'use client';

import React, { useState, useEffect } from 'react';
import { AdminNav } from '@/components/layout/AdminNav';
import { useAuth } from '@/lib/auth-context';
import { Profile, Company, BuyerStatus } from '@/types/database';
import {
  Users,
  CheckCircle,
  XCircle,
  AlertCircle,
  Building2,
  Globe,
  Mail,
  Phone,
  Calendar,
  ExternalLink,
  Search,
  Trash2,
} from 'lucide-react';

export default function AdminBuyersPage() {
  const { user } = useAuth();
  const [buyers, setBuyers] = useState<(Profile & { company?: Company })[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedBuyer, setSelectedBuyer] = useState<(Profile & { company?: Company }) | null>(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetchBuyers();
  }, [statusFilter]);

  const fetchBuyers = async () => {
    try {
      setLoading(true);
      const url = statusFilter === 'all' ? '/api/buyers' : `/api/buyers?status=${statusFilter}`;
      const res = await fetch(url, {
        cache: 'no-store',
        headers: {
          'x-user-email': user?.email || 'admin@iqueenlifestyle.com',
        },
      });
      if (res.ok) {
        const data = await res.json();
        setBuyers(data.buyers || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (profileId: string, newStatus: BuyerStatus) => {
    try {
      setUpdating(true);
      const res = await fetch('/api/buyers', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-user-email': user?.email || 'admin@iqueenlifestyle.com',
        },
        body: JSON.stringify({
          profileId,
          status: newStatus,
          notes: adminNotes,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        alert(`Buyer status updated to ${newStatus.toUpperCase()}`);
        setSelectedBuyer(null);
        setAdminNotes('');
        fetchBuyers();
      } else {
        alert(data.error || 'Failed to update buyer status.');
      }
    } catch (err: any) {
      alert(err.message);
    } finally {
      setUpdating(false);
    }
  };

  const formatDateDMY = (dateStr?: string) => {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const handleDeleteBuyer = async (buyer: Profile & { company?: Company }) => {
    if (
      !confirm(
        `Delete buyer application for "${buyer.full_name}" (${buyer.email})? This action cannot be undone.`
      )
    ) {
      return;
    }

    try {
      setUpdating(true);
      const res = await fetch('/api/buyers', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'x-user-email': user?.email || 'admin@iqueenlifestyle.com',
        },
        body: JSON.stringify({ profileId: buyer.id }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        alert('Buyer application deleted.');
        setSelectedBuyer(null);
        setAdminNotes('');
        fetchBuyers();
      } else {
        alert(data.error || 'Failed to delete buyer application.');
      }
    } catch (err: any) {
      alert(err.message || 'Failed to delete buyer application.');
    } finally {
      setUpdating(false);
    }
  };

  const statuses = ['all', 'pending', 'approved', 'rejected', 'suspended'];

  return (
    <div className="space-y-6 pb-20">
      <AdminNav />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 pt-4">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest3 text-gold-700">
            Wholesale Governance
          </span>
          <h1 className="font-serif text-3xl font-bold text-charcoal-900">
            Buyer Account Verification & Access Control
          </h1>
          <p className="text-xs text-charcoal-600 max-w-xl mt-1">
            Review company credentials, business models, and overseas trade records before granting access to the private technical catalogue.
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto border-b border-charcoal-200 pb-2">
          {statuses.map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`text-xs px-3.5 py-1.5 rounded-full font-medium transition capitalize ${
                statusFilter === st
                  ? 'bg-charcoal-900 text-white font-bold'
                  : 'bg-white text-charcoal-700 hover:bg-champagne-50 border border-charcoal-200'
              }`}
            >
              {st === 'all' ? 'All Applicants' : st}
            </button>
          ))}
        </div>

        {/* Buyers Table */}
        <div className="bg-white rounded-xl border border-charcoal-200 overflow-hidden shadow-xs">
          {loading ? (
            <div className="py-20 text-center text-xs text-charcoal-500">
              Loading buyer registrations...
            </div>
          ) : buyers.length === 0 ? (
            <div className="py-20 text-center text-xs text-charcoal-500">
              No buyers found under status: {statusFilter}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs divide-y divide-charcoal-200">
                <thead className="bg-charcoal-50 text-charcoal-600 font-semibold uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="px-4 py-3">Applicant / Contact</th>
                    <th className="px-4 py-3">Company Name</th>
                    <th className="px-4 py-3">Country & Market</th>
                    <th className="px-4 py-3">Business Model</th>
                    <th className="px-4 py-3">Registered Date</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-charcoal-100">
                  {buyers.map((b) => (
                    <tr key={b.id} className="hover:bg-champagne-50/20">
                      <td className="px-4 py-3.5">
                        <div className="font-bold text-charcoal-900">{b.full_name}</div>
                        <div className="text-[11px] text-charcoal-500 font-mono">{b.email}</div>
                        <div className="text-[11px] text-charcoal-500">{b.phone}</div>
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-charcoal-900">
                          {b.company?.company_name || 'N/A'}
                        </div>
                        {b.company?.website && (
                          <a
                            href={b.company.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[10px] text-gold-700 hover:underline flex items-center gap-1"
                          >
                            <span>Website</span>
                            <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                        )}
                      </td>

                      <td className="px-4 py-3.5 text-charcoal-800 font-medium">
                        {b.company?.country || 'International'}
                      </td>

                      <td className="px-4 py-3.5 text-charcoal-700">
                        <span className="px-2 py-0.5 rounded bg-charcoal-100 font-medium text-[11px]">
                          {b.company?.business_type || 'Retailer'}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 text-charcoal-600">
                        {formatDateDMY(b.created_at)}
                      </td>

                      <td className="px-4 py-3.5">
                        <span
                          className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase ${
                            b.status === 'approved'
                              ? 'bg-emerald-100 text-emerald-800'
                              : b.status === 'pending'
                              ? 'bg-amber-100 text-amber-800 animate-pulse'
                              : b.status === 'rejected'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-charcoal-200 text-charcoal-800'
                          }`}
                        >
                          {b.status}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 text-right">
                        <button
                          onClick={() => {
                            setSelectedBuyer(b);
                            setAdminNotes(b.company?.verification_notes || '');
                          }}
                          className="px-3 py-1 bg-charcoal-900 hover:bg-gold-600 text-white font-semibold rounded text-[11px] transition"
                        >
                          Review & Decide
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Verification Modal */}
        {selectedBuyer && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full border border-gold-200 overflow-hidden animate-in fade-in">
              <div className="p-6 border-b border-charcoal-100 bg-champagne-50/50 flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-gold-700 tracking-wider">
                    Buyer Verification Desk
                  </span>
                  <h3 className="font-serif text-2xl font-bold text-charcoal-900">
                    {selectedBuyer.company?.company_name}
                  </h3>
                </div>
                <button
                  onClick={() => setSelectedBuyer(null)}
                  className="text-charcoal-400 hover:text-charcoal-900 text-lg font-bold p-1"
                >
                  &times;
                </button>
              </div>

              <div className="p-6 space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-3 p-3 rounded-lg bg-charcoal-50 border border-charcoal-200">
                  <div>
                    <span className="text-charcoal-500 block">Contact Name:</span>
                    <strong className="text-charcoal-900">{selectedBuyer.full_name}</strong>
                  </div>
                  <div>
                    <span className="text-charcoal-500 block">Business Email:</span>
                    <strong className="text-charcoal-900">{selectedBuyer.email}</strong>
                  </div>
                  <div>
                    <span className="text-charcoal-500 block">Country:</span>
                    <strong className="text-charcoal-900">{selectedBuyer.company?.country}</strong>
                  </div>
                  <div>
                    <span className="text-charcoal-500 block">Expected Volume:</span>
                    <strong className="text-charcoal-900">{selectedBuyer.company?.expected_order_volume || 'N/A'}</strong>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                    Internal Verification Notes / KYC Checks:
                  </label>
                  <textarea
                    rows={3}
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                    placeholder="e.g. Verified VAT number on VIES registry. Confirmed retail presence in Stockholm."
                    className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none"
                  />
                </div>

                <div className="pt-2 flex flex-col sm:flex-row gap-2">
                  <button
                    onClick={() => handleUpdateStatus(selectedBuyer.id, 'approved')}
                    disabled={updating}
                    className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider rounded transition flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span>Approve Wholesale Access</span>
                  </button>

                  <button
                    onClick={() => handleUpdateStatus(selectedBuyer.id, 'rejected')}
                    disabled={updating}
                    className="py-2.5 px-4 bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-wider rounded transition"
                  >
                    Reject
                  </button>

                  <button
                    onClick={() => handleUpdateStatus(selectedBuyer.id, 'suspended')}
                    disabled={updating}
                    className="py-2.5 px-4 bg-charcoal-700 hover:bg-charcoal-800 text-white font-bold text-xs uppercase tracking-wider rounded transition"
                  >
                    Suspend
                  </button>

                  <button
                    onClick={() => handleDeleteBuyer(selectedBuyer)}
                    disabled={updating}
                    className="py-2.5 px-3.5 border border-red-300 text-red-700 hover:bg-red-50 font-bold text-xs uppercase tracking-wider rounded transition inline-flex items-center justify-center gap-1"
                    title="Delete Application"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
