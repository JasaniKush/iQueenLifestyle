'use client';

import React, { useState, useEffect } from 'react';
import { AdminNav } from '@/components/layout/AdminNav';
import { Enquiry, EnquiryStatus } from '@/types/database';
import {
  FileText,
  MessageSquare,
  Mail,
  CheckCircle,
  Clock,
  ArrowRight,
  ExternalLink,
  DollarSign,
  Truck,
  Building2,
} from 'lucide-react';
import Image from 'next/image';

export default function AdminEnquiriesPage() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedEnquiry, setSelectedEnquiry] = useState<Enquiry | null>(null);
  const [internalNotes, setInternalNotes] = useState('');
  const [newStatus, setNewStatus] = useState<EnquiryStatus>('under_review');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetchEnquiries();
  }, [statusFilter]);

  const fetchEnquiries = async () => {
    try {
      setLoading(true);
      const url = statusFilter === 'all' ? '/api/enquiries' : `/api/enquiries?status=${statusFilter}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setEnquiries(data.enquiries || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    if (!selectedEnquiry) return;
    try {
      setUpdating(true);
      const res = await fetch(`/api/enquiries/${selectedEnquiry.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: newStatus,
          internal_notes: internalNotes,
        }),
      });

      if (res.ok) {
        alert('Enquiry status and merchandising notes updated successfully.');
        setSelectedEnquiry(null);
        fetchEnquiries();
      }
    } catch (err: any) {
      alert(err.message);
    } finally {
      setUpdating(false);
    }
  };

  const getWhatsAppFollowUp = (enq: Enquiry) => {
    const text = `Hello ${enq.buyer?.full_name || 'Buyer'} (${enq.company?.company_name || 'Partner'}), this is the iQueen Lifestyle export merchandising desk regarding your Wholesale RFQ ${enq.reference_number} for ${enq.destination_country}. We have reviewed your styles and prepared FOB pricing.`;
    const phone = enq.buyer?.phone || '+919820012345';
    return `https://wa.me/${phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(text)}`;
  };

  const statuses: { label: string; value: string }[] = [
    { label: 'All RFQs', value: 'all' },
    { label: 'New', value: 'new' },
    { label: 'Under Review', value: 'under_review' },
    { label: 'Quotation Sent', value: 'quotation_sent' },
    { label: 'Negotiation', value: 'negotiation' },
    { label: 'Converted', value: 'converted' },
    { label: 'Closed', value: 'closed' },
  ];

  return (
    <div className="space-y-6 pb-20">
      <AdminNav />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 pt-4">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest3 text-gold-700">
            Export Commercial CRM
          </span>
          <h1 className="font-serif text-3xl font-bold text-charcoal-900">
            Wholesale RFQ & Quotation Management
          </h1>
          <p className="text-xs text-charcoal-600 max-w-xl mt-1">
            Manage bulk pricing requests, prepare FOB Mumbai quotations, and manage communication with international buyers.
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto border-b border-charcoal-200 pb-2">
          {statuses.map((s) => (
            <button
              key={s.value}
              onClick={() => setStatusFilter(s.value)}
              className={`text-xs px-3.5 py-1.5 rounded-full font-medium transition whitespace-nowrap ${
                statusFilter === s.value
                  ? 'bg-charcoal-900 text-white font-bold'
                  : 'bg-white text-charcoal-700 hover:bg-champagne-50 border border-charcoal-200'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* Enquiries Table */}
        <div className="bg-white rounded-xl border border-charcoal-200 overflow-hidden shadow-xs">
          {loading ? (
            <div className="py-20 text-center text-xs text-charcoal-500">
              Loading quotation enquiries...
            </div>
          ) : enquiries.length === 0 ? (
            <div className="py-20 text-center text-xs text-charcoal-500">
              No enquiries found under {statusFilter}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs divide-y divide-charcoal-200">
                <thead className="bg-charcoal-50 text-charcoal-600 font-semibold uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="px-4 py-3">Reference No.</th>
                    <th className="px-4 py-3">Buyer & Company</th>
                    <th className="px-4 py-3">Destination</th>
                    <th className="px-4 py-3">Styles / Total Units</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-charcoal-100">
                  {enquiries.map((enq) => {
                    const totalUnits = (enq.items || []).reduce((acc, i) => acc + i.requested_quantity, 0);
                    return (
                      <tr key={enq.id} className="hover:bg-champagne-50/20">
                        <td className="px-4 py-3.5 font-mono font-bold text-charcoal-900">
                          {enq.reference_number}
                          <span className="text-[10px] text-charcoal-400 block font-normal">
                            {new Date(enq.created_at).toLocaleDateString()}
                          </span>
                        </td>

                        <td className="px-4 py-3.5">
                          <div className="font-bold text-charcoal-900">
                            {enq.buyer?.full_name || 'Buyer'}
                          </div>
                          <div className="text-[11px] text-gold-700 font-medium">
                            {enq.company?.company_name || 'Overseas Client'}
                          </div>
                          <div className="text-[10px] text-charcoal-500 font-mono">
                            {enq.buyer?.email}
                          </div>
                        </td>

                        <td className="px-4 py-3.5 text-charcoal-800 font-medium">
                          {enq.destination_country}
                        </td>

                        <td className="px-4 py-3.5">
                          <span className="font-semibold text-charcoal-900">
                            {enq.items?.length || 0} style(s)
                          </span>{' '}
                          • <strong className="text-gold-800">{totalUnits} pcs</strong>
                        </td>

                        <td className="px-4 py-3.5">
                          <span
                            className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase ${
                              enq.status === 'new'
                                ? 'bg-blue-100 text-blue-800 animate-pulse'
                                : enq.status === 'quotation_sent'
                                ? 'bg-emerald-100 text-emerald-800'
                                : enq.status === 'under_review'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-charcoal-100 text-charcoal-700'
                            }`}
                          >
                            {enq.status.replace('_', ' ')}
                          </span>
                        </td>

                        <td className="px-4 py-3.5 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <a
                              href={getWhatsAppFollowUp(enq)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded"
                              title="Message Buyer on WhatsApp"
                            >
                              <MessageSquare className="w-4 h-4" />
                            </a>
                            <button
                              onClick={() => {
                                setSelectedEnquiry(enq);
                                setInternalNotes(enq.internal_notes || '');
                                setNewStatus(enq.status);
                              }}
                              className="px-3 py-1 bg-charcoal-900 hover:bg-gold-600 text-white rounded font-semibold text-[11px] transition"
                            >
                              Manage Quote
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Modal: Detailed Quotation Manager */}
        {selectedEnquiry && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full border border-gold-200 overflow-hidden max-h-[90vh] flex flex-col animate-in fade-in">
              <div className="p-6 border-b border-charcoal-100 bg-champagne-50/50 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-mono uppercase font-bold text-gold-700 tracking-wider">
                    RFQ Quotation Desk • {selectedEnquiry.reference_number}
                  </span>
                  <h3 className="font-serif text-2xl font-bold text-charcoal-900">
                    {selectedEnquiry.company?.company_name || selectedEnquiry.buyer?.full_name}
                  </h3>
                </div>
                <button
                  onClick={() => setSelectedEnquiry(null)}
                  className="text-charcoal-400 hover:text-charcoal-900 text-lg font-bold p-1"
                >
                  &times;
                </button>
              </div>

              <div className="p-6 space-y-5 overflow-y-auto flex-1 text-xs">
                {/* Destination & Buyer info */}
                <div className="grid grid-cols-3 gap-3 p-3 rounded-lg bg-charcoal-50 border border-charcoal-200">
                  <div>
                    <span className="text-charcoal-500 block">Destination:</span>
                    <strong className="text-charcoal-900">{selectedEnquiry.destination_country}</strong>
                  </div>
                  <div>
                    <span className="text-charcoal-500 block">Buyer Phone:</span>
                    <strong className="text-charcoal-900">{selectedEnquiry.buyer?.phone}</strong>
                  </div>
                  <div>
                    <span className="text-charcoal-500 block">Submission Date:</span>
                    <strong className="text-charcoal-900">{new Date(selectedEnquiry.created_at).toLocaleDateString()}</strong>
                  </div>
                </div>

                {selectedEnquiry.message && (
                  <div className="p-3 bg-champagne-50/50 rounded border border-gold-200 text-charcoal-800">
                    <strong className="block text-charcoal-900 mb-0.5">Buyer Custom Requirements:</strong>
                    {selectedEnquiry.message}
                  </div>
                )}

                {/* Line Items */}
                <div className="space-y-2">
                  <div className="font-bold text-charcoal-900 text-sm">
                    Requested Line Items ({selectedEnquiry.items?.length || 0})
                  </div>
                  <div className="border border-charcoal-200 rounded-lg divide-y divide-charcoal-200 max-h-48 overflow-y-auto">
                    {(selectedEnquiry.items || []).map((item, idx) => (
                      <div key={idx} className="p-3 flex items-center justify-between gap-3">
                        <div>
                          <div className="font-bold text-charcoal-900">{item.product?.title || 'Garment'}</div>
                          <div className="text-[11px] text-charcoal-500 font-mono">SKU: {item.product?.sku}</div>
                          <div className="text-[11px] text-charcoal-700">
                            Color: <strong>{item.requested_color}</strong> | Size: <strong>{item.requested_size}</strong>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-charcoal-900 text-sm">{item.requested_quantity} pcs</div>
                          {item.target_price_note && (
                            <div className="text-[10px] text-gold-700 italic">{item.target_price_note}</div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Status selector & Internal Notes */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div>
                    <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                      Update Enquiry Status
                    </label>
                    <select
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value as any)}
                      className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 font-semibold bg-white"
                    >
                      <option value="new">New</option>
                      <option value="under_review">Under Review</option>
                      <option value="quotation_sent">Quotation Sent</option>
                      <option value="negotiation">Negotiation</option>
                      <option value="converted">Converted (Order Placed)</option>
                      <option value="closed">Closed / Archived</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                      Quick Action Links
                    </label>
                    <a
                      href={getWhatsAppFollowUp(selectedEnquiry)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded font-semibold text-xs flex items-center justify-center gap-1.5 transition"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Send Quote via WhatsApp</span>
                    </a>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                    Internal Merchandising Notes & Official FOB Pricing Summary:
                  </label>
                  <textarea
                    rows={4}
                    value={internalNotes}
                    onChange={(e) => setInternalNotes(e.target.value)}
                    placeholder="Enter FOB Mumbai unit rate, lead times, custom labeling charges, and packing carton estimates..."
                    className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="p-4 bg-charcoal-50 border-t border-charcoal-200 flex justify-end gap-2">
                <button
                  onClick={() => setSelectedEnquiry(null)}
                  className="px-4 py-2 border border-charcoal-300 rounded text-xs font-semibold text-charcoal-700 hover:bg-white"
                >
                  Cancel
                </button>
                <button
                  onClick={handleUpdate}
                  disabled={updating}
                  className="px-5 py-2 bg-charcoal-900 hover:bg-gold-600 text-white rounded text-xs font-bold uppercase tracking-wider"
                >
                  {updating ? 'Saving...' : 'Save & Update RFQ'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
