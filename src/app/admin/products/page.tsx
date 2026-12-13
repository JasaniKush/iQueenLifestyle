'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { AdminNav } from '@/components/layout/AdminNav';
import { formatWholesalePrice } from '@/lib/price-utils';
import { Product, ProductStatus, Category } from '@/types/database';
import {
  Plus,
  Search,
  Filter,
  Sparkles,
  CheckCircle,
  Archive,
  Trash2,
  AlertTriangle,
  ArrowRight,
  Edit,
  Eye,
  Layers,
  Loader2,
} from 'lucide-react';

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [bulkProcessing, setBulkProcessing] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [togglingPriceId, setTogglingPriceId] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/categories', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.categories)) setCategories(data.categories);
      })
      .catch(() => {});
  }, []);

  const handleToggleProductPrice = async (prod: Product) => {
    const nextVal = !Boolean(prod.show_price);
    try {
      setTogglingPriceId(prod.id);
      const res = await fetch(`/api/products/${prod.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-user-email': 'admin@iqueenlifestyle.com',
        },
        body: JSON.stringify({ show_price: nextVal }),
      });
      if (res.ok) {
        setProducts((prev) =>
          prev.map((item) => (item.id === prod.id ? { ...item, show_price: nextVal } : item))
        );
        setActionMessage(
          `Customer price for "${prod.title}" turned ${nextVal ? 'ON' : 'OFF'}.`
        );
        setTimeout(() => setActionMessage(null), 3000);
      } else {
        const err = await res.json().catch(() => ({}));
        alert(err.error || 'Failed to update product price toggle.');
      }
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Failed to update product price toggle.');
    } finally {
      setTogglingPriceId(null);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [statusFilter, categoryFilter, searchQuery]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (categoryFilter !== 'all') params.set('category', categoryFilter);
      if (searchQuery) params.set('search', searchQuery);

      const res = await fetch(`/api/products?${params.toString()}`, {
        headers: { 'x-user-email': 'admin@iqueenlifestyle.com' },
      });
      if (res.ok) {
        const data = await res.json();
        setProducts(data.products || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const selectAll = () => {
    if (selectedIds.length === products.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(products.map((p) => p.id));
    }
  };

  const handleBulkStatusChange = async (newStatus: ProductStatus) => {
    if (selectedIds.length === 0 || bulkProcessing) return;
    try {
      setBulkProcessing(true);
      const total = selectedIds.length;
      setActionMessage(`Updating ${total} styles to ${newStatus.replace('_', ' ').toUpperCase()}...`);

      const res = await fetch('/api/products/bulk', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-email': 'admin@iqueenlifestyle.com',
        },
        body: JSON.stringify({
          action: 'status',
          ids: selectedIds,
          status: newStatus,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Bulk update failed.');
      }

      setActionMessage(`Successfully updated ${data.updatedCount ?? total} styles to ${newStatus.replace('_', ' ').toUpperCase()}`);
      setSelectedIds([]);
      await fetchProducts();
      setTimeout(() => setActionMessage(null), 3500);
    } catch (err: any) {
      alert(err.message);
      setActionMessage(null);
    } finally {
      setBulkProcessing(false);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0 || bulkProcessing) return;
    const total = selectedIds.length;
    if (!confirm(`Are you sure you want to permanently delete ${total} product(s)?`)) return;
    try {
      setBulkProcessing(true);
      setActionMessage(`Deleting all ${total} selected product(s)...`);

      const res = await fetch('/api/products/bulk', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-email': 'admin@iqueenlifestyle.com',
        },
        body: JSON.stringify({
          action: 'delete',
          ids: selectedIds,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Bulk delete failed.');
      }

      setActionMessage(`Successfully deleted ${data.deletedCount ?? total} product(s).`);
      setSelectedIds([]);
      await fetchProducts();
      setTimeout(() => setActionMessage(null), 3500);
    } catch (err: any) {
      alert(err.message);
      setActionMessage(null);
    } finally {
      setBulkProcessing(false);
    }
  };

  const statuses = [
    { label: 'All Styles', value: 'all' },
    { label: 'Pending AI Review', value: 'pending_review' },
    { label: 'Published', value: 'published' },
    { label: 'Draft', value: 'draft' },
    { label: 'Archived', value: 'archived' },
  ];

  return (
    <div className="space-y-6 pb-20">
      <AdminNav />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 pt-4">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest3 text-gold-700">
              Style Master
            </span>
            <h1 className="font-serif text-3xl font-bold text-charcoal-900">
              Garment Catalogue Management
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/admin/uploads"
              className="px-4 py-2 bg-gold-500 hover:bg-gold-600 text-charcoal-950 font-bold text-xs uppercase tracking-wider rounded transition flex items-center gap-1.5 shadow-sm"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Upload Batch</span>
            </Link>

            <Link
              href="/admin/products/new"
              className="px-4 py-2 bg-charcoal-900 hover:bg-charcoal-800 text-white font-semibold text-xs uppercase tracking-wider rounded transition flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Product Manually</span>
            </Link>
          </div>
        </div>

        {/* Action toast */}
        {actionMessage && (
          <div className="p-3 bg-emerald-50 border border-emerald-300 text-xs font-semibold text-emerald-800 rounded flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-600" />
            <span>{actionMessage}</span>
          </div>
        )}

        {/* Status Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto border-b border-charcoal-200 pb-2">
          {statuses.map((s) => (
            <button
              key={s.value}
              onClick={() => setStatusFilter(s.value)}
              className={`text-xs px-3.5 py-1.5 rounded-full font-medium transition whitespace-nowrap ${
                statusFilter === s.value
                  ? 'bg-charcoal-900 text-white shadow-xs font-bold'
                  : 'bg-white text-charcoal-600 hover:bg-champagne-50 border border-charcoal-200'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* Search & Bulk Toolbar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 p-4 rounded-lg bg-champagne-50/40 border border-charcoal-200">
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={selectedIds.length === products.length && products.length > 0}
              onChange={selectAll}
              className="rounded border-charcoal-300 text-gold-600 focus:ring-gold-500"
            />
            <span className="text-xs text-charcoal-700 font-semibold">
              {selectedIds.length > 0 ? `${selectedIds.length} selected` : 'Select All'}
            </span>

            {selectedIds.length > 0 && (
              <div className="flex items-center gap-2 pl-3 border-l border-charcoal-300">
                <button
                  onClick={() => handleBulkStatusChange('published')}
                  disabled={bulkProcessing}
                  className="px-2.5 py-1 bg-emerald-600 text-white text-[11px] font-bold rounded hover:bg-emerald-700 transition flex items-center gap-1 disabled:opacity-50"
                >
                  {bulkProcessing && <Loader2 className="w-3 h-3 animate-spin" />}
                  Approve & Publish
                </button>
                <button
                  onClick={() => handleBulkStatusChange('archived')}
                  disabled={bulkProcessing}
                  className="px-2.5 py-1 bg-charcoal-800 text-white text-[11px] font-medium rounded hover:bg-charcoal-700 transition disabled:opacity-50"
                >
                  Archive
                </button>
                <button
                  onClick={handleBulkDelete}
                  disabled={bulkProcessing}
                  className="px-2.5 py-1 bg-red-600 text-white text-[11px] font-medium rounded hover:bg-red-700 transition disabled:opacity-50"
                >
                  Delete
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-1.5 text-xs border border-charcoal-300 rounded-full bg-white focus:outline-none focus:border-gold-500"
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.name}>
                  {cat.name}{cat.is_active ? '' : ' (Inactive)'}
                </option>
              ))}
            </select>

            <div className="relative min-w-[240px]">
              <Search className="w-4 h-4 text-charcoal-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by SKU, fabric, title..."
                className="w-full pl-9 pr-4 py-1.5 text-xs border border-charcoal-300 rounded-full bg-white focus:outline-none focus:border-gold-500"
              />
            </div>
          </div>
        </div>

        {/* Products Table */}
        <div className="bg-white rounded-xl border border-charcoal-200 overflow-hidden shadow-xs">
          {loading ? (
            <div className="py-20 text-center text-xs text-charcoal-500">
              Loading styles...
            </div>
          ) : products.length === 0 ? (
            <div className="py-20 text-center space-y-3">
              <Layers className="w-10 h-10 text-charcoal-400 mx-auto" />
              <h3 className="font-serif text-lg font-bold text-charcoal-800">
                No styles found
              </h3>
              <p className="text-xs text-charcoal-500">
                Try modifying your filter or run the AI Catalogue Upload engine.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs divide-y divide-charcoal-200">
                <thead className="bg-charcoal-50 text-charcoal-600 font-semibold uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="px-4 py-3 w-10"></th>
                    <th className="px-4 py-3">Garment / Photo</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Fabric & Specs</th>
                    <th className="px-4 py-3">AI Confidence & Provenance</th>
                    <th className="px-4 py-3">Price View</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-charcoal-100">
                  {products.map((p) => (
                    <tr key={p.id} className="hover:bg-champagne-50/20">
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(p.id)}
                          onChange={() => toggleSelect(p.id)}
                          className="rounded border-charcoal-300 text-gold-600 focus:ring-gold-500"
                        />
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-16 relative bg-charcoal-100 rounded overflow-hidden flex-shrink-0 border border-charcoal-200">
                            {p.images?.[0]?.image_url ? (
                              <Image
                                src={p.images[0].image_url}
                                alt={p.title}
                                fill
                                className="object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-[9px] text-charcoal-400">
                                No Img
                              </div>
                            )}
                          </div>
                          <div>
                            <h4 className="font-bold text-charcoal-900 truncate max-w-xs">
                              {p.title}
                            </h4>
                            <div className="font-mono text-gold-700 font-semibold text-[11px]">
                              {p.sku}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3 text-charcoal-700">
                        <span className="font-medium">{p.category}</span>
                        {p.subcategory && (
                          <span className="text-[10px] text-charcoal-500 block">
                            {p.subcategory}
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3 max-w-xs truncate text-charcoal-700">
                        <div>{p.fabric}</div>
                        <div className="text-[10px] text-charcoal-500">
                          {p.neckline ? `${p.neckline} • ` : ''}
                          {p.sleeve_type || ''}
                        </div>
                      </td>

                      <td className="px-4 py-3">
                        {p.ai_metadata ? (
                          <div className="space-y-1">
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold text-charcoal-900 text-[11px]">
                                {Math.round(p.ai_metadata.overall_confidence * 100)}%
                              </span>
                              <div className="w-16 h-1.5 rounded-full bg-charcoal-200 overflow-hidden">
                                <div
                                  className="h-full bg-gold-600"
                                  style={{
                                    width: `${p.ai_metadata.overall_confidence * 100}%`,
                                  }}
                                />
                              </div>
                            </div>
                            {p.ai_metadata.warnings && p.ai_metadata.warnings.length > 0 && (
                              <span className="inline-flex items-center gap-1 text-[10px] text-amber-800 bg-amber-50 border border-amber-200 px-1.5 py-0.2 rounded font-medium">
                                <AlertTriangle className="w-2.5 h-2.5" />
                                {p.ai_metadata.warnings.length} warning(s)
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-charcoal-400 text-[11px]">Manual Entry</span>
                        )}
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            role="switch"
                            aria-checked={Boolean(p.show_price)}
                            aria-label={`Toggle price visibility for ${p.title}`}
                            disabled={togglingPriceId === p.id}
                            onClick={() => handleToggleProductPrice(p)}
                            className={`relative inline-flex h-5 w-10 shrink-0 items-center rounded-full transition-colors cursor-pointer disabled:opacity-50 ${
                              p.show_price ? 'bg-emerald-600' : 'bg-charcoal-300'
                            }`}
                          >
                            <span
                              className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                                p.show_price ? 'translate-x-5' : 'translate-x-1'
                              }`}
                            />
                          </button>
                          <div className="text-[10px]">
                            <span
                              className={`font-bold uppercase block ${
                                p.show_price ? 'text-emerald-700' : 'text-charcoal-500'
                              }`}
                            >
                              {p.show_price ? 'ON' : 'OFF'}
                            </span>
                            {formatWholesalePrice(p.wholesale_price, p.price_currency) && (
                              <span className="font-mono text-charcoal-700">
                                {formatWholesalePrice(p.wholesale_price, p.price_currency)}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3">
                        <span
                          className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase ${
                            p.status === 'published'
                              ? 'bg-emerald-100 text-emerald-800'
                              : p.status === 'pending_review'
                              ? 'bg-gold-100 text-gold-900 border border-gold-300'
                              : p.status === 'draft'
                              ? 'bg-charcoal-100 text-charcoal-700'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {p.status.replace('_', ' ')}
                        </span>
                      </td>

                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/catalogue/${p.id}`}
                            className="p-1 text-charcoal-500 hover:text-charcoal-900"
                            title="Preview Public Spec"
                          >
                            <Eye className="w-4 h-4" />
                          </Link>
                          <Link
                            href={`/admin/products/${p.id}/edit`}
                            className="px-2.5 py-1 bg-charcoal-900 hover:bg-gold-600 text-white rounded text-[11px] font-semibold transition"
                          >
                            Review & Edit
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
