'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { AdminNav } from '@/components/layout/AdminNav';
import { useAuth } from '@/lib/auth-context';
import { Product, Profile, Enquiry, CatalogueUpload } from '@/types/database';
import {
  Sparkles,
  ShoppingBag,
  Users,
  FileText,
  AlertCircle,
  Clock,
  ArrowRight,
  TrendingUp,
  FileDown,
  Plus,
  ShieldCheck,
  CheckCircle,
} from 'lucide-react';

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [buyers, setBuyers] = useState<Profile[]>([]);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMetrics();
  }, []);

  const fetchMetrics = async () => {
    try {
      setLoading(true);
      const [prodRes, buyerRes, enqRes] = await Promise.all([
        fetch('/api/products?status=all', { headers: { 'x-user-email': 'admin@iqueenlifestyle.com' } }),
        fetch('/api/buyers'),
        fetch('/api/enquiries'),
      ]);

      if (prodRes.ok) {
        const prodData = await prodRes.json();
        setProducts(prodData.products || []);
      }
      if (buyerRes.ok) {
        const buyerData = await buyerRes.json();
        setBuyers(buyerData.buyers || []);
      }
      if (enqRes.ok) {
        const enqData = await enqRes.json();
        setEnquiries(enqData.enquiries || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const totalProducts = products.length;
  const publishedProducts = products.filter((p) => p.status === 'published').length;
  const pendingAiReviews = products.filter((p) => p.status === 'pending_review').length;
  const pendingBuyers = buyers.filter((b) => b.status === 'pending');
  const newEnquiries = enquiries.filter((e) => e.status === 'new');

  return (
    <div className="space-y-6 pb-20">
      <AdminNav />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest3 text-gold-700">
              Operations & Catalogue Control
            </span>
            <h1 className="font-serif text-3xl font-bold text-charcoal-900">
              Executive Admin Dashboard
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/admin/uploads"
              className="px-4 py-2 bg-gold-500 hover:bg-gold-600 text-charcoal-950 font-bold text-xs uppercase tracking-wider rounded transition flex items-center gap-1.5 shadow-sm"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Catalogue Upload</span>
            </Link>

            <Link
              href="/admin/products/new"
              className="px-4 py-2 bg-charcoal-900 hover:bg-charcoal-800 text-white font-semibold text-xs uppercase tracking-wider rounded transition flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Product</span>
            </Link>

            <Link
              href="/admin/pdf-generator"
              className="px-4 py-2 bg-white text-charcoal-800 border border-charcoal-300 hover:border-gold-400 font-semibold text-xs uppercase tracking-wider rounded transition flex items-center gap-1.5"
            >
              <FileDown className="w-3.5 h-3.5 text-gold-600" />
              <span>Generate PDF Lookbook</span>
            </Link>

            <Link
              href="/admin/hero-slider"
              className="px-4 py-2 bg-white text-charcoal-800 border border-charcoal-300 hover:border-gold-400 font-semibold text-xs uppercase tracking-wider rounded transition flex items-center gap-1.5"
            >
              <span>Hero Slider</span>
              <ArrowRight className="w-3.5 h-3.5 text-gold-600" />
            </Link>
          </div>
        </div>

        {/* Action Alerts / Pending Items */}
        {(pendingAiReviews > 0 || pendingBuyers.length > 0 || newEnquiries.length > 0) && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {pendingAiReviews > 0 && (
              <div className="p-4 rounded-lg bg-gold-50 border border-gold-300 flex items-start justify-between gap-3 shadow-xs">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-gold-900">
                    <Sparkles className="w-4 h-4 text-gold-600" />
                    <span>AI Review Queue</span>
                  </div>
                  <p className="text-xs text-charcoal-700">
                    <strong>{pendingAiReviews}</strong> extracted garment draft(s) awaiting review and approval.
                  </p>
                </div>
                <Link
                  href="/admin/products?status=pending_review"
                  className="px-2.5 py-1.5 bg-gold-600 text-white rounded text-[11px] font-bold hover:bg-gold-700 transition flex-shrink-0"
                >
                  Review
                </Link>
              </div>
            )}

            {pendingBuyers.length > 0 && (
              <div className="p-4 rounded-lg bg-amber-50 border border-amber-300 flex items-start justify-between gap-3 shadow-xs">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
                    <Clock className="w-4 h-4 text-amber-600" />
                    <span>Buyer Approvals</span>
                  </div>
                  <p className="text-xs text-charcoal-700">
                    <strong>{pendingBuyers.length}</strong> wholesale buyer applicant(s) waiting for credential approval.
                  </p>
                </div>
                <Link
                  href="/admin/buyers?status=pending"
                  className="px-2.5 py-1.5 bg-amber-600 text-white rounded text-[11px] font-bold hover:bg-amber-700 transition flex-shrink-0"
                >
                  Approve
                </Link>
              </div>
            )}

            {newEnquiries.length > 0 && (
              <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-300 flex items-start justify-between gap-3 shadow-xs">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
                    <FileText className="w-4 h-4 text-emerald-600" />
                    <span>New Wholesale RFQs</span>
                  </div>
                  <p className="text-xs text-charcoal-700">
                    <strong>{newEnquiries.length}</strong> new quotation request(s) received from overseas buyers.
                  </p>
                </div>
                <Link
                  href="/admin/enquiries?status=new"
                  className="px-2.5 py-1.5 bg-emerald-600 text-white rounded text-[11px] font-bold hover:bg-emerald-700 transition flex-shrink-0"
                >
                  Quote
                </Link>
              </div>
            )}
          </div>
        )}

        {/* 6 Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          <div className="p-4 rounded-lg bg-white border border-charcoal-200 shadow-xs space-y-1">
            <span className="text-[10px] uppercase font-bold text-charcoal-400">Total Styles</span>
            <div className="font-serif text-2xl font-bold text-charcoal-900">{totalProducts}</div>
            <span className="text-[10px] text-charcoal-500">In database</span>
          </div>

          <div className="p-4 rounded-lg bg-white border border-charcoal-200 shadow-xs space-y-1">
            <span className="text-[10px] uppercase font-bold text-charcoal-400">Published</span>
            <div className="font-serif text-2xl font-bold text-emerald-600">{publishedProducts}</div>
            <span className="text-[10px] text-charcoal-500">Live to buyers</span>
          </div>

          <div className="p-4 rounded-lg bg-white border border-charcoal-200 shadow-xs space-y-1">
            <span className="text-[10px] uppercase font-bold text-charcoal-400">AI Reviews</span>
            <div className="font-serif text-2xl font-bold text-gold-600">{pendingAiReviews}</div>
            <span className="text-[10px] text-charcoal-500">Drafts pending</span>
          </div>

          <div className="p-4 rounded-lg bg-white border border-charcoal-200 shadow-xs space-y-1">
            <span className="text-[10px] uppercase font-bold text-charcoal-400">Total Buyers</span>
            <div className="font-serif text-2xl font-bold text-charcoal-900">{buyers.length}</div>
            <span className="text-[10px] text-charcoal-500">Registered</span>
          </div>

          <div className="p-4 rounded-lg bg-white border border-charcoal-200 shadow-xs space-y-1">
            <span className="text-[10px] uppercase font-bold text-charcoal-400">Pending Buyers</span>
            <div className="font-serif text-2xl font-bold text-amber-600">{pendingBuyers.length}</div>
            <span className="text-[10px] text-charcoal-500">Awaiting check</span>
          </div>

          <div className="p-4 rounded-lg bg-white border border-charcoal-200 shadow-xs space-y-1">
            <span className="text-[10px] uppercase font-bold text-charcoal-400">Total RFQs</span>
            <div className="font-serif text-2xl font-bold text-purple-600">{enquiries.length}</div>
            <span className="text-[10px] text-charcoal-500">Quotation leads</span>
          </div>
        </div>

        {/* Grid: Recent AI Extractions & Recent RFQs */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left: Pending AI Review Products */}
          <div className="bg-white p-6 rounded-xl border border-charcoal-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-serif text-xl font-bold text-charcoal-900 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-gold-600" />
                  Recent AI Extractions & Drafts
                </h2>
                <p className="text-xs text-charcoal-500">
                  Verify extracted specifications before publishing
                </p>
              </div>
              <Link
                href="/admin/products"
                className="text-xs font-semibold text-gold-700 hover:underline"
              >
                All Products
              </Link>
            </div>

            <div className="divide-y divide-charcoal-100">
              {products.slice(0, 4).map((p) => (
                <div key={p.id} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <h4 className="text-xs font-bold text-charcoal-900 truncate max-w-xs">
                      {p.title}
                    </h4>
                    <div className="text-[11px] font-mono text-gold-700">
                      SKU: {p.sku} • {p.category}
                    </div>
                    {p.ai_metadata && (
                      <div className="text-[10px] text-charcoal-500 mt-0.5">
                        AI Confidence: <strong>{Math.round(p.ai_metadata.overall_confidence * 100)}%</strong> • {p.ai_metadata.warnings?.length || 0} warning(s)
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                        p.status === 'published'
                          ? 'bg-emerald-100 text-emerald-800'
                          : p.status === 'pending_review'
                          ? 'bg-gold-100 text-gold-800'
                          : 'bg-charcoal-100 text-charcoal-700'
                      }`}
                    >
                      {p.status.replace('_', ' ')}
                    </span>
                    <Link
                      href={`/admin/products/${p.id}/edit`}
                      className="text-xs text-charcoal-600 hover:text-charcoal-950 font-semibold underline"
                    >
                      Review
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Recent Wholesale Buyer Registrations */}
          <div className="bg-white p-6 rounded-xl border border-charcoal-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-serif text-xl font-bold text-charcoal-900 flex items-center gap-2">
                  <Users className="w-5 h-5 text-gold-600" />
                  Wholesale Buyer Applications
                </h2>
                <p className="text-xs text-charcoal-500">
                  Approve overseas retail buyers for digital catalogue access
                </p>
              </div>
              <Link
                href="/admin/buyers"
                className="text-xs font-semibold text-gold-700 hover:underline"
              >
                Manage All
              </Link>
            </div>

            <div className="divide-y divide-charcoal-100">
              {buyers.slice(0, 4).map((b) => (
                <div key={b.id} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <h4 className="text-xs font-bold text-charcoal-900">
                      {b.full_name}
                    </h4>
                    <div className="text-[11px] text-charcoal-500 font-mono">
                      {b.email} • {b.phone}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase ${
                        b.status === 'approved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : b.status === 'pending'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {b.status}
                    </span>
                    <Link
                      href="/admin/buyers"
                      className="text-xs text-charcoal-600 hover:text-charcoal-950 font-semibold underline"
                    >
                      View
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
