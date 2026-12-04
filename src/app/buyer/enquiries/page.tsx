'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { Enquiry } from '@/types/database';
import {
  FileText,
  Clock,
  CheckCircle,
  ShoppingBag,
  ArrowRight,
  ArrowLeft,
  Building2,
  Search,
} from 'lucide-react';

export default function BuyerEnquiriesListPage() {
  const { user, company } = useAuth();
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    if (user?.id) {
      fetchMyEnquiries();
    }
  }, [user]);

  const fetchMyEnquiries = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/enquiries?buyer_id=${user?.id}`);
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

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'new':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">New RFQ</span>;
      case 'under_review':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">Under Review</span>;
      case 'quotation_sent':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">Quotation Ready</span>;
      case 'negotiation':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-800">Negotiation</span>;
      default:
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-charcoal-100 text-charcoal-800">{status}</span>;
    }
  };

  const filteredEnquiries = enquiries.filter((enq) => {
    const matchesSearch =
      enq.reference_number?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      enq.destination_country?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      enq.items?.some((i) => i.product?.title?.toLowerCase().includes(searchQuery.toLowerCase()) || i.product?.sku?.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesStatus = statusFilter === 'all' || enq.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Top Navigation Breadcrumb */}
      <div className="flex items-center justify-between">
        <Link
          href="/buyer/dashboard"
          className="inline-flex items-center gap-1.5 text-xs text-charcoal-600 hover:text-gold-700 font-medium transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Buyer Dashboard
        </Link>
        <Link
          href="/catalogue"
          className="px-4 py-2 bg-charcoal-900 hover:bg-gold-600 text-white font-semibold text-xs uppercase tracking-wider rounded transition flex items-center gap-1.5 shadow-sm"
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          <span>New Wholesale RFQ</span>
        </Link>
      </div>

      {/* Header Banner */}
      <div className="p-8 rounded-xl bg-charcoal-950 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border border-charcoal-800 shadow-luxury">
        <div className="space-y-1.5">
          <span className="text-[10px] font-bold tracking-widest3 uppercase text-gold-400 font-mono">
            WHOLESALE RFQ TRACKING
          </span>
          <h1 className="font-serif text-3xl font-bold">
            My RFQ Enquiries ({enquiries.length})
          </h1>
          <p className="text-xs text-charcoal-400 max-w-xl">
            Track status, official FOB Mumbai pricing quotes, and export shipping timelines for your submitted bulk orders.
          </p>
        </div>

        {company && (
          <div className="text-xs text-charcoal-300 bg-charcoal-900 p-3 rounded-lg border border-charcoal-800 space-y-0.5">
            <div className="font-bold text-white flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-gold-400" />
              {company.company_name}
            </div>
            <div className="text-[11px] text-charcoal-400">{company.country} • {company.business_type}</div>
          </div>
        )}
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 p-4 rounded-lg bg-champagne-50/40 border border-charcoal-200">
        <div className="flex items-center gap-2 overflow-x-auto">
          {['all', 'new', 'under_review', 'quotation_sent', 'negotiation'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`text-xs px-3 py-1.5 rounded-full font-medium transition capitalize whitespace-nowrap ${
                statusFilter === st
                  ? 'bg-charcoal-900 text-white shadow-xs'
                  : 'bg-white text-charcoal-700 hover:bg-champagne-100 border border-charcoal-200'
              }`}
            >
              {st === 'all' ? 'All RFQs' : st.replace('_', ' ')}
            </button>
          ))}
        </div>

        <div className="relative min-w-[240px]">
          <Search className="w-4 h-4 text-charcoal-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by RFQ #, destination..."
            className="w-full pl-9 pr-4 py-1.5 text-xs border border-charcoal-300 rounded-full bg-white focus:outline-none focus:border-gold-500"
          />
        </div>
      </div>

      {/* List / Table */}
      <div className="bg-white rounded-xl border border-charcoal-200 overflow-hidden shadow-xs">
        {loading ? (
          <div className="py-20 text-center text-xs text-charcoal-500">
            Loading RFQ enquiries...
          </div>
        ) : filteredEnquiries.length === 0 ? (
          <div className="py-16 text-center space-y-3">
            <FileText className="w-10 h-10 text-charcoal-400 mx-auto" />
            <h3 className="font-serif text-lg font-bold text-charcoal-800">
              No Enquiries Found
            </h3>
            <p className="text-xs text-charcoal-500 max-w-sm mx-auto">
              Select garments from our Western wear catalogue and submit a multi-product RFQ to receive official FOB pricing.
            </p>
            <Link
              href="/catalogue"
              className="inline-block mt-2 px-5 py-2 bg-charcoal-900 text-white rounded text-xs font-semibold uppercase tracking-wider hover:bg-gold-600 transition"
            >
              Explore Catalogue
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs divide-y divide-charcoal-200">
              <thead className="bg-charcoal-50 text-charcoal-600 font-semibold uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="px-4 py-3">Reference No.</th>
                  <th className="px-4 py-3">Submission Date</th>
                  <th className="px-4 py-3">Items / Units</th>
                  <th className="px-4 py-3">Destination</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-charcoal-100">
                {filteredEnquiries.map((enq) => {
                  const totalUnits = (enq.items || []).reduce((acc, i) => acc + i.requested_quantity, 0);
                  return (
                    <tr key={enq.id} className="hover:bg-champagne-50/20">
                      <td className="px-4 py-3.5 font-mono font-bold text-charcoal-900">
                        {enq.reference_number}
                      </td>
                      <td className="px-4 py-3.5 text-charcoal-600">
                        {new Date(enq.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="font-semibold text-charcoal-800">
                          {enq.items?.length || 0} style(s)
                        </span>{' '}
                        • {totalUnits} pcs
                      </td>
                      <td className="px-4 py-3.5 text-charcoal-700">
                        {enq.destination_country}
                      </td>
                      <td className="px-4 py-3.5">
                        {getStatusBadge(enq.status)}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <Link
                          href={`/buyer/enquiries/${enq.id}`}
                          className="px-3 py-1 bg-charcoal-900 hover:bg-gold-600 text-white rounded text-[11px] font-semibold transition"
                        >
                          View Details
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
