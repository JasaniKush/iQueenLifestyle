'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { AdminNav } from '@/components/layout/AdminNav';
import { useAuth } from '@/lib/auth-context';
import { Category } from '@/types/database';
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  X,
  UploadCloud,
  ArrowUp,
  ArrowDown,
  Loader2,
  Tags,
  CheckCircle2,
  PauseCircle,
  AlertTriangle,
} from 'lucide-react';

export default function AdminCategoriesPage() {
  const { user, isAdmin, isLoading: authLoading } = useAuth();

  const [categories, setCategories] = useState<Category[]>([]);
  const [stats, setStats] = useState({ total: 0, active: 0, inactive: 0 });
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');

  // Create / Edit Modal
  const [showModal, setShowModal] = useState(false);
  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [formName, setFormName] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formImageUrl, setFormImageUrl] = useState('');
  const [formOrder, setFormOrder] = useState<number>(1);
  const [formIsActive, setFormIsActive] = useState<boolean>(true);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  // Quick busy id (toggle/order)
  const [busyCategoryId, setBusyCategoryId] = useState<string | null>(null);

  // Delete / Reassign Modal
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [reassignToId, setReassignToId] = useState<string>('');
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const authHeaders = useMemo(
    () => ({
      'x-user-email': user?.email || 'admin@iqueenlifestyle.com',
    }),
    [user?.email]
  );

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMsg(null);
      const res = await fetch('/api/categories', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to load categories.');
      }
      setCategories(Array.isArray(data.categories) ? data.categories : []);
      if (data.stats) {
        setStats(data.stats);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Unable to load categories.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const filteredCategories = useMemo(() => {
    return categories.filter((cat) => {
      if (statusFilter === 'active' && !cat.is_active) return false;
      if (statusFilter === 'inactive' && cat.is_active) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const hit =
          cat.name.toLowerCase().includes(q) ||
          (cat.description || '').toLowerCase().includes(q) ||
          cat.slug.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [categories, searchQuery, statusFilter]);

  const showToast = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  const openCreateModal = () => {
    const nextOrder =
      categories.reduce((max, c) => (c.display_order > max ? c.display_order : max), 0) + 1;
    setEditingCat(null);
    setFormName('');
    setFormDescription('');
    setFormImageUrl('');
    setFormOrder(nextOrder);
    setFormIsActive(true);
    setModalError(null);
    setShowModal(true);
  };

  const openEditModal = (cat: Category) => {
    setEditingCat(cat);
    setFormName(cat.name);
    setFormDescription(cat.description || '');
    setFormImageUrl(cat.image_url || '');
    setFormOrder(cat.display_order || 1);
    setFormIsActive(cat.is_active);
    setModalError(null);
    setShowModal(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploadingImage(true);
      setModalError(null);
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/products/upload-image', {
        method: 'POST',
        headers: authHeaders,
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Image upload failed.');
      }
      setFormImageUrl(data.imageUrl);
    } catch (err: any) {
      setModalError(err.message || 'Image upload failed.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) {
      setModalError('Category name is required.');
      return;
    }

    try {
      setSaving(true);
      setModalError(null);
      const payload = {
        name: formName.trim(),
        description: formDescription.trim(),
        image_url: formImageUrl.trim(),
        display_order: Number(formOrder) || 1,
        is_active: formIsActive,
      };

      const res = editingCat
        ? await fetch(`/api/categories/${editingCat.id}`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              ...authHeaders,
            },
            body: JSON.stringify(payload),
          })
        : await fetch('/api/categories', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              ...authHeaders,
            },
            body: JSON.stringify(payload),
          });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save category.');
      }

      setShowModal(false);
      setEditingCat(null);
      await fetchCategories();

      if (editingCat && data.renamedProductsCount > 0) {
        showToast(
          `Updated "${data.category.name}" and propagated rename to ${data.renamedProductsCount} product(s).`
        );
      } else {
        showToast(
          editingCat
            ? `Category "${data.category.name}" updated.`
            : `Category "${data.category.name}" added.`
        );
      }
    } catch (err: any) {
      setModalError(err.message || 'Failed to save category.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (cat: Category) => {
    try {
      setBusyCategoryId(cat.id);
      const res = await fetch(`/api/categories/${cat.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders,
        },
        body: JSON.stringify({ is_active: !cat.is_active }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update status.');
      }
      await fetchCategories();
      showToast(
        `"${cat.name}" is now ${!cat.is_active ? 'Active' : 'Inactive'}.`
      );
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to update category status.');
    } finally {
      setBusyCategoryId(null);
    }
  };

  const handleAdjustOrder = async (cat: Category, delta: number) => {
    const sorted = [...categories].sort((a, b) => a.display_order - b.display_order);
    const idx = sorted.findIndex((c) => c.id === cat.id);
    const neighborIdx = idx + delta;
    if (idx === -1 || neighborIdx < 0 || neighborIdx >= sorted.length) return;

    const neighbor = sorted[neighborIdx];
    const currentOrder = cat.display_order;
    const targetOrder = neighbor.display_order === currentOrder ? currentOrder + delta : neighbor.display_order;

    try {
      setBusyCategoryId(cat.id);
      await fetch(`/api/categories/${cat.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({ display_order: targetOrder }),
      });
      await fetch(`/api/categories/${neighbor.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({ display_order: currentOrder }),
      });
      await fetchCategories();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to reorder category.');
    } finally {
      setBusyCategoryId(null);
    }
  };

  const openDeleteDialog = (cat: Category) => {
    const others = categories.filter((c) => c.id !== cat.id);
    const preferredTarget = others.find((c) => c.is_active) || others[0];
    setDeleteTarget(cat);
    setReassignToId(preferredTarget ? preferredTarget.id : '');
    setDeleteError(null);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const count = deleteTarget.product_count ?? 0;
    if (count > 0 && !reassignToId) {
      setDeleteError('Please select a target category to reassign existing products.');
      return;
    }

    try {
      setDeleting(true);
      setDeleteError(null);
      const res = await fetch(`/api/categories/${deleteTarget.id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders,
        },
        body: JSON.stringify(
          count > 0 ? { reassignToCategoryId: reassignToId } : {}
        ),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Failed to delete category.');
      }

      const deletedName = deleteTarget.name;
      setDeleteTarget(null);
      await fetchCategories();
      if (data.reassignedCount > 0) {
        showToast(
          `Deleted "${deletedName}" and reassigned ${data.reassignedCount} product(s) to "${data.reassignedTo}".`
        );
      } else {
        showToast(`Deleted unused category "${deletedName}".`);
      }
    } catch (err: any) {
      setDeleteError(err.message || 'Failed to delete category.');
    } finally {
      setDeleting(false);
    }
  };

  const formatDate = (iso?: string) => {
    if (!iso) return '—';
    try {
      return new Date(iso).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return '—';
    }
  };

  const otherCategories = useMemo(
    () => (deleteTarget ? categories.filter((c) => c.id !== deleteTarget.id) : []),
    [categories, deleteTarget]
  );

  if (!authLoading && !isAdmin) {
    return (
      <div className="space-y-6 pb-20">
        <AdminNav />
        <div className="max-w-xl mx-auto px-4 pt-16 text-center space-y-3">
          <AlertTriangle className="w-8 h-8 text-red-500 mx-auto" />
          <h1 className="font-serif text-2xl font-bold text-charcoal-900">
            Administrator Access Required
          </h1>
          <p className="text-xs text-charcoal-600">
            Please sign in with an authorized administrator account to manage categories.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20">
      <AdminNav />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 pt-4">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest3 text-gold-700">
              Catalogue Taxonomy
            </span>
            <h1 className="font-serif text-3xl font-bold text-charcoal-900">
              Category Management
            </h1>
            <p className="text-xs text-charcoal-600 max-w-2xl mt-1">
              Manage dynamic garment categories used across product creation, editing, and storefront filters.
              Inactive categories remain attached to existing products without appearing for new listings.
            </p>
          </div>

          <button
            onClick={openCreateModal}
            className="px-4 py-2.5 bg-charcoal-900 hover:bg-gold-600 text-white font-semibold text-xs uppercase tracking-wider rounded transition flex items-center justify-center gap-1.5 shadow-sm shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Add Category</span>
          </button>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl border border-charcoal-200 p-4 shadow-xs flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-charcoal-500">
                Total Categories
              </p>
              <p className="font-serif text-2xl font-bold text-charcoal-900 mt-1">
                {stats.total}
              </p>
            </div>
            <div className="w-10 h-10 rounded-full bg-champagne-50 border border-gold-200 flex items-center justify-center text-gold-700">
              <Tags className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white rounded-xl border border-charcoal-200 p-4 shadow-xs flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-charcoal-500">
                Active Categories
              </p>
              <p className="font-serif text-2xl font-bold text-emerald-700 mt-1">
                {stats.active}
              </p>
            </div>
            <div className="w-10 h-10 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white rounded-xl border border-charcoal-200 p-4 shadow-xs flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-charcoal-500">
                Inactive Categories
              </p>
              <p className="font-serif text-2xl font-bold text-charcoal-700 mt-1">
                {stats.inactive}
              </p>
            </div>
            <div className="w-10 h-10 rounded-full bg-charcoal-100 border border-charcoal-200 flex items-center justify-center text-charcoal-600">
              <PauseCircle className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Notifications */}
        {successMsg && (
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center justify-between">
            <span>{successMsg}</span>
            <button onClick={() => setSuccessMsg(null)} className="text-emerald-700 hover:text-emerald-900">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
        {errorMsg && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-center justify-between">
            <span>{errorMsg}</span>
            <button onClick={() => setErrorMsg(null)} className="text-red-700 hover:text-red-900">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Search & Filter Toolbar */}
        <div className="bg-white rounded-xl border border-charcoal-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-charcoal-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search category by name, slug, or description..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1.5">
            {(['all', 'active', 'inactive'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-1.5 rounded text-xs font-semibold capitalize transition ${
                  statusFilter === tab
                    ? 'bg-charcoal-900 text-white'
                    : 'bg-charcoal-50 text-charcoal-700 hover:bg-charcoal-100'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Category List / Table */}
        {loading ? (
          <div className="py-16 text-center text-xs text-charcoal-500 bg-white rounded-xl border border-charcoal-200">
            <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2 text-gold-600" />
            Loading categories...
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="py-16 text-center bg-white rounded-xl border border-charcoal-200 space-y-3">
            <p className="text-sm font-semibold text-charcoal-800">
              {categories.length === 0 ? 'No categories configured yet' : 'No categories match your filters'}
            </p>
            {categories.length === 0 && (
              <button
                onClick={openCreateModal}
                className="px-4 py-2 bg-charcoal-900 text-white text-xs font-semibold rounded hover:bg-gold-600 transition"
              >
                Add First Category
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block bg-white rounded-xl border border-charcoal-200 overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-champagne-50/50 border-b border-charcoal-200 text-[10px] font-bold uppercase tracking-wider text-charcoal-600">
                      <th className="py-3 px-4">Order</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Products</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Updated</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-charcoal-100 text-xs">
                    {filteredCategories.map((cat, index) => (
                      <tr key={cat.id} className="hover:bg-champagne-50/20 transition">
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono font-bold text-charcoal-700 w-6">
                              #{cat.display_order}
                            </span>
                            <div className="flex flex-col">
                              <button
                                onClick={() => handleAdjustOrder(cat, -1)}
                                disabled={busyCategoryId === cat.id || index === 0}
                                title="Move Up"
                                className="p-0.5 text-charcoal-500 hover:text-charcoal-900 disabled:opacity-30"
                              >
                                <ArrowUp className="w-3 h-3" />
                              </button>
                              <button
                                onClick={() => handleAdjustOrder(cat, 1)}
                                disabled={busyCategoryId === cat.id || index === filteredCategories.length - 1}
                                title="Move Down"
                                className="p-0.5 text-charcoal-500 hover:text-charcoal-900 disabled:opacity-30"
                              >
                                <ArrowDown className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </td>

                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-11 h-11 rounded-lg bg-champagne-50 border border-charcoal-200 overflow-hidden shrink-0 flex items-center justify-center relative">
                              {cat.image_url ? (
                                <Image
                                  src={cat.image_url}
                                  alt={cat.name}
                                  fill
                                  className="object-cover"
                                />
                              ) : (
                                <span className="font-serif text-sm font-bold text-gold-700">
                                  {cat.name.charAt(0).toUpperCase()}
                                </span>
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="font-semibold text-charcoal-900 truncate">
                                {cat.name}
                              </div>
                              <div className="text-[11px] font-mono text-charcoal-500">
                                /{cat.slug}
                              </div>
                              {cat.description && (
                                <p className="text-[11px] text-charcoal-500 line-clamp-1 max-w-sm mt-0.5">
                                  {cat.description}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="py-3 px-4 whitespace-nowrap">
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold bg-champagne-50 text-charcoal-800 border border-charcoal-200">
                            {cat.product_count ?? 0} product{(cat.product_count ?? 0) === 1 ? '' : 's'}
                          </span>
                        </td>

                        <td className="py-3 px-4 whitespace-nowrap">
                          <button
                            onClick={() => handleToggleActive(cat)}
                            disabled={busyCategoryId === cat.id}
                            className="inline-flex items-center gap-2 group"
                            title={cat.is_active ? 'Click to deactivate' : 'Click to activate'}
                          >
                            <span
                              className={`w-9 h-5 rounded-full transition-colors p-0.5 flex items-center ${
                                cat.is_active ? 'bg-emerald-600 justify-end' : 'bg-charcoal-300 justify-start'
                              }`}
                            >
                              <span className="w-4 h-4 rounded-full bg-white shadow-xs" />
                            </span>
                            <span
                              className={`text-[11px] font-bold uppercase ${
                                cat.is_active ? 'text-emerald-700' : 'text-charcoal-500'
                              }`}
                            >
                              {cat.is_active ? 'Active' : 'Inactive'}
                            </span>
                          </button>
                        </td>

                        <td className="py-3 px-4 whitespace-nowrap text-charcoal-500 text-[11px]">
                          <div>{formatDate(cat.updated_at)}</div>
                          <div className="text-[10px] text-charcoal-400">
                            Created {formatDate(cat.created_at)}
                          </div>
                        </td>

                        <td className="py-3 px-4 whitespace-nowrap text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              onClick={() => openEditModal(cat)}
                              className="px-2.5 py-1.5 text-charcoal-700 hover:text-gold-700 hover:bg-champagne-50 rounded font-semibold inline-flex items-center gap-1 transition"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </button>
                            <button
                              onClick={() => openDeleteDialog(cat)}
                              className="px-2.5 py-1.5 text-red-600 hover:bg-red-50 rounded font-semibold inline-flex items-center gap-1 transition"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile Cards */}
            <div className="grid grid-cols-1 gap-3 md:hidden">
              {filteredCategories.map((cat) => (
                <div
                  key={cat.id}
                  className="bg-white rounded-xl border border-charcoal-200 p-4 space-y-3 shadow-xs"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 rounded-lg bg-champagne-50 border border-charcoal-200 overflow-hidden shrink-0 flex items-center justify-center relative">
                        {cat.image_url ? (
                          <Image src={cat.image_url} alt={cat.name} fill className="object-cover" />
                        ) : (
                          <span className="font-serif text-base font-bold text-gold-700">
                            {cat.name.charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-semibold text-sm text-charcoal-900 truncate">
                          {cat.name}
                        </h3>
                        <p className="text-[11px] font-mono text-charcoal-500">
                          Order #{cat.display_order} · {cat.product_count ?? 0} products
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => handleToggleActive(cat)}
                      disabled={busyCategoryId === cat.id}
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        cat.is_active
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-charcoal-100 text-charcoal-600'
                      }`}
                    >
                      {cat.is_active ? 'Active' : 'Inactive'}
                    </button>
                  </div>

                  {cat.description && (
                    <p className="text-xs text-charcoal-600">{cat.description}</p>
                  )}

                  <div className="pt-2 border-t border-charcoal-100 flex items-center justify-between text-xs">
                    <span className="text-[11px] text-charcoal-400">
                      Updated {formatDate(cat.updated_at)}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openEditModal(cat)}
                        className="px-2.5 py-1 border border-charcoal-200 rounded font-semibold text-charcoal-800"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => openDeleteDialog(cat)}
                        className="px-2.5 py-1 border border-red-200 text-red-600 rounded font-semibold"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-charcoal-100 pb-3">
              <h3 className="font-serif text-xl font-bold text-charcoal-900">
                {editingCat ? `Edit Category: ${editingCat.name}` : 'Add New Category'}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-charcoal-400 hover:text-charcoal-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {modalError && (
              <div className="p-2.5 rounded bg-red-50 border border-red-200 text-red-700 text-xs">
                {modalError}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                  Category Name *
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. Resortwear"
                  className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none"
                />
                {editingCat && editingCat.name !== formName.trim() && formName.trim() !== '' && (
                  <p className="text-[11px] text-gold-700 mt-1">
                    Renaming this category will automatically update all {editingCat.product_count ?? 0} associated product(s).
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                  Description (Optional)
                </label>
                <textarea
                  rows={2}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Brief category description..."
                  className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                  Category Image (Optional)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={formImageUrl}
                    onChange={(e) => setFormImageUrl(e.target.value)}
                    placeholder="Paste image URL or upload file..."
                    className="flex-1 px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none"
                  />
                  <label className="px-3 py-2 bg-champagne-100 hover:bg-champagne-200 text-charcoal-800 text-xs font-semibold rounded cursor-pointer flex items-center gap-1 shrink-0 transition">
                    <UploadCloud className="w-3.5 h-3.5" />
                    <span>{uploadingImage ? 'Uploading...' : 'Upload'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                      disabled={uploadingImage}
                    />
                  </label>
                </div>
                {formImageUrl && (
                  <div className="mt-2 flex items-center gap-3">
                    <div className="relative h-16 w-16 rounded border border-charcoal-200 overflow-hidden bg-charcoal-50">
                      <Image src={formImageUrl} alt="Category preview" fill className="object-cover" />
                    </div>
                    <button
                      type="button"
                      onClick={() => setFormImageUrl('')}
                      className="text-[11px] text-red-600 hover:underline"
                    >
                      Remove image
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 items-center">
                <div>
                  <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={formOrder}
                    onChange={(e) => setFormOrder(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-2.5 pt-5">
                  <input
                    type="checkbox"
                    id="categoryActiveToggle"
                    checked={formIsActive}
                    onChange={(e) => setFormIsActive(e.target.checked)}
                    className="w-4 h-4 text-gold-600 border-charcoal-300 rounded focus:ring-gold-500"
                  />
                  <label
                    htmlFor="categoryActiveToggle"
                    className="text-xs font-semibold text-charcoal-800 cursor-pointer"
                  >
                    Active Category
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-charcoal-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-charcoal-600 hover:text-charcoal-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2 bg-charcoal-900 hover:bg-gold-600 text-white font-semibold text-xs uppercase tracking-wider rounded transition flex items-center gap-1.5"
                >
                  {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>
                    {saving ? 'Saving...' : editingCat ? 'Save Changes' : 'Create Category'}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete & Reassignment Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5 text-red-600">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                <h3 className="font-serif text-lg font-bold text-charcoal-900">
                  Delete Category &ldquo;{deleteTarget.name}&rdquo;
                </h3>
              </div>
              <button
                onClick={() => setDeleteTarget(null)}
                className="text-charcoal-400 hover:text-charcoal-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {(deleteTarget.product_count ?? 0) > 0 ? (
              <div className="space-y-3">
                <p className="text-xs text-charcoal-700 leading-relaxed">
                  <strong>{deleteTarget.product_count}</strong> product(s) are currently assigned to{' '}
                  <strong>{deleteTarget.name}</strong>. Products will <strong>not</strong> be deleted.
                  Select a category below to safely reassign those products before deleting this category:
                </p>

                {otherCategories.length === 0 ? (
                  <div className="p-3 rounded bg-amber-50 border border-amber-200 text-amber-800 text-xs">
                    No other category exists to reassign products to. Please create or keep at least one other category before deleting this one.
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                      Reassign Products To *
                    </label>
                    <select
                      value={reassignToId}
                      onChange={(e) => setReassignToId(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none bg-white"
                    >
                      {otherCategories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}{c.is_active ? '' : ' (Inactive)'}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-xs text-charcoal-600 leading-relaxed">
                This category has <strong>0</strong> assigned products. Are you sure you want to permanently remove{' '}
                <strong>{deleteTarget.name}</strong>?
              </p>
            )}

            {deleteError && (
              <div className="p-2.5 rounded bg-red-50 border border-red-200 text-red-700 text-xs">
                {deleteError}
              </div>
            )}

            <div className="flex justify-end gap-2.5 pt-2 border-t border-charcoal-100">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 text-xs font-semibold text-charcoal-600 hover:text-charcoal-900"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={
                  deleting ||
                  ((deleteTarget.product_count ?? 0) > 0 && (!reassignToId || otherCategories.length === 0))
                }
                onClick={handleConfirmDelete}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-xs font-semibold rounded transition flex items-center gap-1.5"
              >
                {deleting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>
                  {(deleteTarget.product_count ?? 0) > 0
                    ? 'Reassign & Delete Category'
                    : 'Delete Category'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
