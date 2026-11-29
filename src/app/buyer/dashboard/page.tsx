'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { Enquiry } from '@/types/database';
import {
  User,
  Building2,
  FileText,
  Clock,
  CheckCircle,
  ShoppingBag,
  ExternalLink,
  MessageSquare,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';

export default function BuyerDashboardPage() {
  const { user, company, isApprovedBuyer } = useAuth();
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);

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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6 sm:space-y-8">
      {/* Buyer Welcome Header */}
      <div className="p-5 sm:p-8 rounded-xl bg-charcoal-950 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-5 sm:gap-6 border border-charcoal-800 shadow-luxury">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold tracking-widest3 uppercase text-gold-400 font-mono">
              WHOLESALE BUYER ACCOUNT
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
              <ShieldCheck className="w-3 h-3" /> Approved Partner
            </span>
          </div>

          <h1 className="font-serif text-2xl sm:text-3xl font-bold">
            Welcome, {user?.full_name}
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-xs text-charcoal-300">
            <span className="flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-gold-400" />
              {company?.company_name} ({company?.country})
            </span>
            <span>•</span>
            <span className="text-charcoal-400">{company?.business_type}</span>
            <span>•</span>
            <span className="font-mono text-charcoal-400">{user?.email}</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/catalogue"
            className="px-5 py-2.5 bg-gold-500 hover:bg-gold-600 text-charcoal-950 font-semibold text-xs uppercase tracking-wider rounded transition flex items-center gap-1.5"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Browse Full Catalogue</span>
          </Link>
          <Link
            href="/buyer/enquiries"
            className="px-5 py-2.5 bg-charcoal-800 hover:bg-charcoal-700 text-white font-medium text-xs uppercase tracking-wider rounded transition border border-charcoal-700"
          >
            My RFQ Enquiries
          </Link>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
        <div className="p-4 sm:p-6 rounded-lg bg-white border border-charcoal-200 space-y-1 shadow-xs">
          <div className="text-[10px] uppercase font-bold text-charcoal-500 tracking-wider">
            Active RFQ Enquiries
          </div>
          <div className="font-serif text-3xl font-bold text-charcoal-900">
            {enquiries.length}
          </div>
          <div className="text-[11px] text-charcoal-500">
            Bulk quotation requests submitted
          </div>
        </div>

        <div className="p-4 sm:p-6 rounded-lg bg-white border border-charcoal-200 space-y-1 shadow-xs">
          <div className="text-[10px] uppercase font-bold text-charcoal-500 tracking-wider">
            Catalogue Status
          </div>
          <div className="font-serif text-3xl font-bold text-emerald-600">
            Unlocked
          </div>
          <div className="text-[11px] text-charcoal-500">
            Full garment grading specs accessible
          </div>
        </div>

        <div className="p-4 sm:p-6 rounded-lg bg-white border border-charcoal-200 space-y-1 shadow-xs">
          <div className="text-[10px] uppercase font-bold text-charcoal-500 tracking-wider">
            Dedicated Merchandiser Desk
          </div>
          <div className="font-serif text-xl font-bold text-charcoal-900">
            iQueen Export Desk
          </div>
          <div className="text-[11px]">
            <a
              href="https://wa.me/919601193420"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline inline-flex items-center gap-1.5 text-emerald-700 font-semibold"
              title="Chat with Merchandiser on WhatsApp"
            >
              <span>+91 96011 93420</span>
              <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-mono font-normal">WhatsApp</span>
            </a>
          </div>
        </div>
      </div>

      {/* Recent RFQ Enquiries Table */}
      <div className="bg-white rounded-xl border border-charcoal-200 overflow-hidden shadow-xs space-y-4 p-4 sm:p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-serif text-2xl font-bold text-charcoal-900">
              Recent Quotation Enquiries
            </h2>
            <p className="text-xs text-charcoal-500">
              Track status, FOB quotes, and shipping schedules for your bulk requests.
            </p>
          </div>
          <Link
            href="/catalogue"
            className="text-xs font-semibold text-gold-700 hover:text-gold-800 flex items-center gap-1 uppercase tracking-wider"
          >
            <span>Create New RFQ</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="py-12 text-center text-xs text-charcoal-500">
            Loading quotation records...
          </div>
        ) : enquiries.length === 0 ? (
          <div className="py-12 text-center space-y-3">
            <FileText className="w-10 h-10 text-charcoal-400 mx-auto" />
            <h3 className="font-serif text-lg font-bold text-charcoal-800">
              No Enquiries Submitted Yet
            </h3>
            <p className="text-xs text-charcoal-500 max-w-sm mx-auto">
              Select garments from our Western wear catalogue and submit a multi-product RFQ to receive official FOB pricing.
            </p>
            <Link
              href="/catalogue"
              className="inline-block mt-2 px-5 py-2 bg-charcoal-900 text-white rounded text-xs font-semibold uppercase tracking-wider"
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
                {enquiries.map((enq) => {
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
                          className="text-xs font-semibold text-gold-700 hover:underline"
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
