'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { AdminNav } from '@/components/layout/AdminNav';
import { Collection } from '@/types/database';
import { Plus, Edit, Trash2, Eye, UploadCloud, Loader2 } from 'lucide-react';

const DEFAULT_COVER =
  'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=1200';

export default function AdminCollectionsPage() {
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCol, setEditingCol] = useState<Collection | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);

  const [formTitle, setFormTitle] = useState('');
  const [formSlug, setFormSlug] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formCover, setFormCover] = useState(DEFAULT_COVER);
  const [formSeason, setFormSeason] = useState('2026/2027');
  const [formOrder, setFormOrder] = useState(1);
  const [formPublished, setFormPublished] = useState(true);

  useEffect(() => {
    fetchCollections();
  }, []);

  const fetchCollections = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/collections');
      if (res.ok) {
        const data = await res.json();
        setCollections(data.collections || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingCol(null);
    setFormTitle('');
    setFormSlug('');
    setFormDescription('');
    setFormCover(DEFAULT_COVER);
    setFormSeason('2026/2027');
    setFormOrder(collections.length + 1);
    setFormPublished(true);
    setShowModal(true);
  };

  const openEditModal = (col: Collection) => {
    setEditingCol(col);
    setFormTitle(col.title);
    setFormSlug(col.slug);
    setFormDescription(col.description || '');
    setFormCover(col.cover_image_url || DEFAULT_COVER);
    setFormSeason(col.season_year || '2026/2027');
    setFormOrder(col.display_order ?? 1);
    setFormPublished(col.is_published ?? true);
    setShowModal(true);
  };

  const handleCoverUpload = async (file: File) => {
    setUploadingCover(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await fetch('/api/products/upload-image', {
        method: 'POST',
        headers: { 'x-user-email': 'admin@iqueenlifestyle.com' },
        body: fd,
      });
      const data = await res.json();
      if (res.ok && data.publicUrl) {
        setFormCover(data.publicUrl);
      } else {
        alert(data.error || 'Cover image upload failed.');
      }
    } catch (err: any) {
      alert(err.message);
    } finally {
      setUploadingCover(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) return;

    const generatedSlug =
      formSlug.trim() ||
      formTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

    try {
      setSaving(true);
      const payload = {
        title: formTitle.trim(),
        slug: generatedSlug,
        description: formDescription.trim(),
        cover_image_url: formCover.trim() || DEFAULT_COVER,
        display_order: Number(formOrder) || 1,
        is_published: formPublished,
        season_year: formSeason.trim(),
      };

      const res = editingCol
        ? await fetch(`/api/collections/${editingCol.id}`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              'x-user-email': 'admin@iqueenlifestyle.com',
            },
            body: JSON.stringify(payload),
          })
        : await fetch('/api/collections', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-user-email': 'admin@iqueenlifestyle.com',
            },
            body: JSON.stringify(payload),
          });

      if (res.ok) {
        setShowModal(false);
        setEditingCol(null);
        await fetchCollections();
      } else {
        const err = await res.json().catch(() => ({}));
        alert(err.error || 'Failed to save collection.');
      }
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (col: Collection) => {
    if (!confirm(`Delete collection "${col.title}"? This action cannot be undone.`)) return;
    try {
      const res = await fetch(`/api/collections/${col.id}`, {
        method: 'DELETE',
        headers: { 'x-user-email': 'admin@iqueenlifestyle.com' },
      });
      if (res.ok) {
        await fetchCollections();
      } else {
        const err = await res.json().catch(() => ({}));
        alert(err.error || 'Failed to delete collection.');
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div className="space-y-6 pb-20">
      <AdminNav />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 pt-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest3 text-gold-700">
              Lookbook Architecture
            </span>
            <h1 className="font-serif text-3xl font-bold text-charcoal-900">
              Collections Management
            </h1>
            <p className="text-xs text-charcoal-600 max-w-xl mt-1">
              Create, edit, or delete seasonal lookbooks and boutique collections.
            </p>
          </div>

          <button
            onClick={openCreateModal}
            className="px-4 py-2 bg-charcoal-900 hover:bg-gold-600 text-white font-semibold text-xs uppercase tracking-wider rounded transition flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Collection</span>
          </button>
        </div>

        {/* Collections Grid */}
        {loading ? (
          <div className="py-16 text-center text-xs text-charcoal-500">Loading collections...</div>
        ) : collections.length === 0 ? (
          <div className="py-16 text-center bg-white rounded-xl border border-charcoal-200 space-y-2">
            <p className="text-sm font-semibold text-charcoal-800">No collections yet</p>
            <button
              onClick={openCreateModal}
              className="px-4 py-2 bg-charcoal-900 text-white text-xs font-semibold rounded hover:bg-gold-600 transition"
            >
              Create First Collection
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {collections.map((col) => (
              <div
                key={col.id}
                className="bg-white rounded-xl border border-charcoal-200 overflow-hidden shadow-xs flex flex-col justify-between"
              >
                <div className="relative h-56 bg-charcoal-100 overflow-hidden">
                  <Image
                    src={col.cover_image_url}
                    alt={col.title}
                    fill
                    className="object-cover"
                  />
                  <div className="absolute top-3 left-3 bg-charcoal-900/80 text-gold-300 font-mono text-[10px] font-bold px-2 py-0.5 rounded">
                    {col.season_year}
                  </div>
                  <div
                    className={`absolute top-3 right-3 text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                      col.is_published
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-charcoal-100 text-charcoal-700'
                    }`}
                  >
                    {col.is_published ? 'Published' : 'Draft'}
                  </div>
                </div>

                <div className="p-5 space-y-2 flex-1">
                  <h3 className="font-serif text-lg font-bold text-charcoal-900">
                    {col.title}
                  </h3>
                  <p className="text-xs text-charcoal-500 line-clamp-2">
                    {col.description}
                  </p>
                  <div className="text-[11px] font-mono text-gold-700 pt-1">
                    Slug: /{col.slug}
                  </div>
                </div>

                <div className="p-3.5 bg-champagne-50/30 border-t border-charcoal-100 flex items-center justify-between gap-2 text-xs">
                  <span className="text-charcoal-600 font-medium">
                    Order: #{col.display_order}
                  </span>

                  <div className="flex items-center gap-2">
                    <a
                      href={`/collections/${col.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2 py-1 text-charcoal-700 hover:text-gold-700 font-semibold flex items-center gap-1 rounded hover:bg-white transition"
                      title="Preview Collection"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Preview</span>
                    </a>

                    <button
                      type="button"
                      onClick={() => openEditModal(col)}
                      className="px-2.5 py-1 bg-charcoal-900 hover:bg-gold-600 text-white font-semibold rounded flex items-center gap-1 transition"
                      title="Edit Collection"
                    >
                      <Edit className="w-3 h-3" />
                      <span>Edit</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(col)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded border border-red-200 transition"
                      title="Delete Collection"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Create / Edit Collection Modal */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full border border-gold-200 overflow-hidden max-h-[90vh] flex flex-col">
              <div className="p-5 border-b border-charcoal-100 bg-champagne-50/50 flex items-center justify-between">
                <h3 className="font-serif text-xl font-bold text-charcoal-900">
                  {editingCol ? `Edit Collection` : `New Western Wear Collection`}
                </h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-charcoal-400 hover:text-charcoal-900 text-lg font-bold p-1"
                >
                  &times;
                </button>
              </div>

              <form onSubmit={handleSave} className="p-6 space-y-4 text-xs overflow-y-auto">
                <div>
                  <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                    Collection Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={formTitle}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFormTitle(val);
                      if (!editingCol) {
                        setFormSlug(
                          val
                            .toLowerCase()
                            .replace(/[^a-z0-9]+/g, '-')
                            .replace(/^-|-$/g, '')
                        );
                      }
                    }}
                    placeholder="e.g. Milan Spring Resort & Linen"
                    className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 font-bold"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                      URL Slug *
                    </label>
                    <input
                      type="text"
                      required
                      value={formSlug}
                      onChange={(e) => setFormSlug(e.target.value)}
                      placeholder="milan-spring"
                      className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                      Season / Year *
                    </label>
                    <input
                      type="text"
                      required
                      value={formSeason}
                      onChange={(e) => setFormSeason(e.target.value)}
                      placeholder="e.g. 2026/2027"
                      className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                      Display Order
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={formOrder}
                      onChange={(e) => setFormOrder(parseInt(e.target.value, 10) || 1)}
                      className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-charcoal-800">
                    Cover Image
                  </label>
                  <label className="flex items-center justify-center gap-2 px-3 py-2.5 border-2 border-dashed border-charcoal-300 hover:border-gold-400 rounded-lg cursor-pointer bg-charcoal-50/40 text-charcoal-700 font-medium">
                    {uploadingCover ? (
                      <><Loader2 className="w-4 h-4 animate-spin text-gold-600" /> Uploading cover...</>
                    ) : (
                      <><UploadCloud className="w-4 h-4 text-gold-600" /> Upload Cover Photo from Computer</>
                    )}
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp"
                      disabled={uploadingCover}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleCoverUpload(f);
                        e.target.value = '';
                      }}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="text"
                    required
                    value={formCover}
                    onChange={(e) => setFormCover(e.target.value)}
                    placeholder="Or paste cover image URL"
                    className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                    Editorial Description
                  </label>
                  <textarea
                    rows={3}
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    placeholder="Describe aesthetics, fabrics, and target export boutique markets..."
                    className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500"
                  />
                </div>

                <label className="flex items-center gap-2 text-xs font-semibold text-charcoal-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formPublished}
                    onChange={(e) => setFormPublished(e.target.checked)}
                    className="rounded border-charcoal-300 text-gold-600 focus:ring-gold-500"
                  />
                  <span>Published (Visible on public website)</span>
                </label>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 border border-charcoal-300 rounded text-charcoal-700 font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving || uploadingCover}
                    className="px-5 py-2 bg-charcoal-900 hover:bg-gold-600 text-white font-bold rounded uppercase tracking-wider disabled:opacity-50"
                  >
                    {saving ? 'Saving...' : editingCol ? 'Save Changes' : 'Create Collection'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
