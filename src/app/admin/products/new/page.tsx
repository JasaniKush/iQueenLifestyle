'use client';

import React, { useState, useEffect, KeyboardEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { AdminNav } from '@/components/layout/AdminNav';
import { PerProductPriceControl } from '@/components/admin/PerProductPriceControl';
import { Category } from '@/types/database';
import { ArrowLeft, CheckCircle, X, Plus, UploadCloud, Loader2, GripVertical, AlertTriangle } from 'lucide-react';

interface UploadedProductImage {
  id: string;
  image_url: string;
  filename: string;
}

export default function NewProductPage() {
  const router = useRouter();

  // ── Core form fields ────────────────────────────────────────────────────
  const [formData, setFormData] = useState({
    sku: `IQL-W26-${Math.floor(1000 + Math.random() * 9000)}`,
    title: '',
    category: 'Dresses',
    subcategory: '',
    description: '',
    fabric: '',
    pattern: 'Solid',
    neckline: '',
    sleeve_type: '',
    sleeve_length: '',
    fit_type: 'Regular Tailored',
    wholesale_price: '',
    price_currency: 'INR',
    show_price: false,
    status: 'published' as 'published' | 'draft' | 'pending_review',
    is_featured: false,
  });

  // ── Uploaded images state (index 0 is always Primary) ───────────────────
  const [uploadedImages, setUploadedImages] = useState<UploadedProductImage[]>([]);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [imageUploadError, setImageUploadError] = useState<string | null>(null);
  const [fileDragActive, setFileDragActive] = useState(false);
  const [dragImageIdx, setDragImageIdx] = useState<number | null>(null);
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);

  // ── Colour chip state ───────────────────────────────────────────────────
  const [colorList, setColorList] = useState<string[]>(['Emerald Noir', 'Champagne Gold']);
  const [newColor, setNewColor] = useState('');
  const [editingColor, setEditingColor] = useState<string | null>(null);
  const [editingColorValue, setEditingColorValue] = useState('');

  // ── Size chip state ─────────────────────────────────────────────────────
  const [sizeList, setSizeList] = useState<string[]>(['XS', 'S', 'M', 'L', 'XL']);
  const [newSize, setNewSize] = useState('');
  const [editingSize, setEditingSize] = useState<string | null>(null);
  const [editingSizeValue, setEditingSizeValue] = useState('');

  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch('/api/categories?active=true', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        const list: Category[] = Array.isArray(data.categories) ? data.categories : [];
        setCategories(list);
        if (list.length > 0) {
          setFormData((prev) => {
            const exists = list.some((c) => c.name === prev.category);
            if (exists) return prev;
            const preferred = list.find((c) => c.name === 'Dresses') || list[0];
            return { ...prev, category: preferred.name };
          });
        } else {
          setFormData((prev) => ({ ...prev, category: '' }));
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setCategoriesLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // ── Colour helpers ──────────────────────────────────────────────────────
  const handleAddColor = () => {
    const v = newColor.trim();
    if (v && !colorList.includes(v)) setColorList((p) => [...p, v]);
    setNewColor('');
  };
  const handleRenameColor = (original: string) => {
    const v = editingColorValue.trim();
    if (v && v !== original) {
      setColorList((p) => p.map((c) => (c === original ? v : c)));
    }
    setEditingColor(null);
    setEditingColorValue('');
  };
  const handleRemoveColor = (c: string) => setColorList((p) => p.filter((x) => x !== c));

  // ── Size helpers ────────────────────────────────────────────────────────
  const handleAddSize = () => {
    const v = newSize.trim();
    if (v && !sizeList.includes(v)) setSizeList((p) => [...p, v]);
    setNewSize('');
  };
  const handleRenameSize = (original: string) => {
    const v = editingSizeValue.trim();
    if (v && v !== original) {
      setSizeList((p) => p.map((s) => (s === original ? v : s)));
    }
    setEditingSize(null);
    setEditingSizeValue('');
  };
  const handleRemoveSize = (s: string) => setSizeList((p) => p.filter((x) => x !== s));

  // ── Image upload & cursor drag-to-reorder ───────────────────────────────
  const handleUploadFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploadingImages(true);
    setImageUploadError(null);
    const newEntries: UploadedProductImage[] = [];

    try {
      for (let i = 0; i < files.length; i++) {
        const f = files[i];
        const fd = new FormData();
        fd.append('image', f);

        const res = await fetch('/api/products/upload-image', {
          method: 'POST',
          headers: { 'x-user-email': 'admin@iqueenlifestyle.com' },
          body: fd,
        });
        const data = await res.json();
        if (res.ok && data.publicUrl) {
          newEntries.push({
            id: `img-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
            image_url: data.publicUrl,
            filename: f.name,
          });
        } else {
          setImageUploadError(data.error || `Failed to upload "${f.name}".`);
        }
      }

      if (newEntries.length > 0) {
        setUploadedImages((prev) => [...prev, ...newEntries]);
      }
    } catch (err: unknown) {
      setImageUploadError(err instanceof Error ? err.message : 'Image upload failed');
    } finally {
      setUploadingImages(false);
    }
  };

  const handleReorderImages = (fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0) return;
    setUploadedImages((prev) => {
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
  };

  const handleRemoveUploadedImage = (index: number) => {
    setUploadedImages((prev) => prev.filter((_, i) => i !== index));
  };

  // ── Submit ──────────────────────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (uploadedImages.length === 0) {
      alert('Please upload at least one product image.');
      return;
    }

    try {
      setSaving(true);

      const variants = colorList.flatMap((c) =>
        sizeList.map((s) => ({
          id: `var-${Date.now()}-${c}-${s}`,
          product_id: '',
          color_name: c,
          size: s,
          sku_variant: `${formData.sku}-${c.slice(0, 3).toUpperCase()}-${s}`,
          moq: 50,
          in_stock: true,
          created_at: new Date().toISOString(),
        }))
      );

      const res = await fetch('/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-email': 'admin@iqueenlifestyle.com',
        },
        body: JSON.stringify({
          sku: formData.sku,
          title: formData.title,
          category: formData.category,
          subcategory: formData.subcategory,
          description: formData.description,
          fabric: formData.fabric,
          pattern: formData.pattern,
          neckline: formData.neckline,
          sleeve_type: formData.sleeve_type,
          sleeve_length: formData.sleeve_length,
          fit_type: formData.fit_type,
          wholesale_price: formData.wholesale_price.trim() || undefined,
          price_currency: formData.price_currency,
          show_price: formData.show_price,
          measurement_unit: 'cm',
          status: formData.status,
          is_featured: formData.is_featured,
          images: uploadedImages.map((img, idx) => ({
            id: img.id,
            product_id: '',
            image_url: img.image_url,
            is_primary: idx === 0,
            display_order: idx + 1,
            alt_text: `${formData.title} — view ${idx + 1}`,
          })),
          variants,
        }),
      });

      if (res.ok) {
        alert('Product created successfully!');
        router.push('/admin/products');
      } else {
        const errData = await res.json().catch(() => ({}));
        alert(errData.error || 'Failed to create product.');
      }
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 pb-20">
      <AdminNav />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 pt-4">
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-1.5 text-xs text-charcoal-600 hover:text-gold-700 font-medium transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Products
        </Link>

        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest3 text-gold-700">
            Manual Entry
          </span>
          <h1 className="font-serif text-3xl font-bold text-charcoal-900">
            Create New Wholesale Style
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="bg-white p-8 rounded-xl border border-charcoal-200 shadow-luxury space-y-6">

          {/* SKU + Title */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                Product SKU *
              </label>
              <input
                type="text"
                required
                value={formData.sku}
                onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded font-mono font-bold focus:border-gold-500 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                Product Title *
              </label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g. Royal Crepe Structured Gown"
                className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded font-bold focus:border-gold-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Category + Subcategory + Status */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                Category *
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                disabled={categoriesLoading && categories.length === 0}
                className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none bg-white"
              >
                {categoriesLoading ? (
                  <option value="">Loading categories...</option>
                ) : categories.length === 0 ? (
                  <option value="">No active categories available</option>
                ) : (
                  categories.map((cat) => (
                    <option key={cat.id} value={cat.name}>
                      {cat.name}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                Subcategory
              </label>
              <input
                type="text"
                value={formData.subcategory}
                onChange={(e) => setFormData({ ...formData, subcategory: e.target.value })}
                placeholder="e.g. Cocktail &amp; Evening"
                className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                Publication Status *
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as 'published' | 'draft' | 'pending_review' })}
                className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none bg-white font-semibold"
              >
                <option value="published">Published (Live to Approved Buyers)</option>
                <option value="draft">Draft (Private to Admins)</option>
                <option value="pending_review">Pending Review</option>
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-charcoal-800 mb-1">
              Description &amp; Tech Pack Notes *
            </label>
            <textarea
              rows={3}
              required
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Describe silhouette, lining, closures, export grading..."
              className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none"
            />
          </div>

          {/* Fabric */}
          <div>
            <label className="block text-xs font-semibold text-charcoal-800 mb-1">
              Fabric *
            </label>
            <input
              type="text"
              required
              value={formData.fabric}
              onChange={(e) => setFormData({ ...formData, fabric: e.target.value })}
              placeholder="e.g. 100% Linen"
              className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none"
            />
          </div>

          {/* Per-Product Custom Price Toggle (Default OFF) */}
          <PerProductPriceControl
            showPrice={formData.show_price}
            price={formData.wholesale_price}
            currency={formData.price_currency}
            onToggleShowPrice={(next) => setFormData({ ...formData, show_price: next })}
            onChangePrice={(val) => setFormData({ ...formData, wholesale_price: val })}
            onChangeCurrency={(val) => setFormData({ ...formData, price_currency: val })}
          />

          {/* Product Images Upload + Cursor Drag-and-Drop Reorder */}
          <div className="p-4 rounded-xl border border-charcoal-200 bg-charcoal-50/40 space-y-3">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-charcoal-800">
                Product Photos * ({uploadedImages.length} uploaded)
              </label>
              <span className="text-[10px] text-gold-700 font-semibold">
                1st image is Primary • Drag thumbnails with cursor to reorder
              </span>
            </div>

            <label
              onDragEnter={(e) => { e.preventDefault(); e.stopPropagation(); setFileDragActive(true); }}
              onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); setFileDragActive(true); }}
              onDragLeave={(e) => { e.preventDefault(); e.stopPropagation(); setFileDragActive(false); }}
              onDrop={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setFileDragActive(false);
                if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                  handleUploadFiles(e.dataTransfer.files);
                }
              }}
              className={`flex flex-col items-center justify-center gap-1.5 px-4 py-6 border-2 border-dashed rounded-lg cursor-pointer transition text-center ${
                fileDragActive
                  ? 'border-gold-500 bg-gold-50 text-gold-800'
                  : uploadingImages
                  ? 'border-gold-300 bg-gold-50/70 text-gold-700'
                  : 'border-charcoal-300 hover:border-gold-400 bg-white text-charcoal-700'
              }`}
            >
              {uploadingImages ? (
                <>
                  <Loader2 className="w-6 h-6 animate-spin text-gold-600" />
                  <span className="text-xs font-semibold">Uploading images...</span>
                </>
              ) : (
                <>
                  <UploadCloud className="w-7 h-7 text-gold-600" />
                  <span className="text-xs font-semibold">
                    Click to upload or drag &amp; drop product images (JPG, PNG, WebP)
                  </span>
                  <span className="text-[10px] text-charcoal-500">
                    Select multiple photos at once — the 1st photo automatically becomes Primary
                  </span>
                </>
              )}
              <input
                type="file"
                multiple
                accept=".jpg,.jpeg,.png,.webp"
                disabled={uploadingImages}
                onChange={(e) => {
                  handleUploadFiles(e.target.files);
                  e.target.value = '';
                }}
                className="hidden"
              />
            </label>

            {imageUploadError && (
              <div className="text-[11px] text-red-700 flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>{imageUploadError}</span>
              </div>
            )}

            {uploadedImages.length > 0 && (
              <div className="flex flex-wrap gap-3 pt-1">
                {uploadedImages.map((img, idx) => (
                  <div
                    key={img.id}
                    draggable
                    onDragStart={(e) => {
                      setDragImageIdx(idx);
                      e.dataTransfer.effectAllowed = 'move';
                      e.dataTransfer.setData('text/plain', String(idx));
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      e.dataTransfer.dropEffect = 'move';
                      if (dragOverIdx !== idx) setDragOverIdx(idx);
                    }}
                    onDragLeave={() => {
                      if (dragOverIdx === idx) setDragOverIdx(null);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      if (dragImageIdx !== null && dragImageIdx !== idx) {
                        handleReorderImages(dragImageIdx, idx);
                      }
                      setDragImageIdx(null);
                      setDragOverIdx(null);
                    }}
                    onDragEnd={() => {
                      setDragImageIdx(null);
                      setDragOverIdx(null);
                    }}
                    className={`relative w-24 h-32 rounded-lg border-2 overflow-hidden bg-white select-none cursor-grab active:cursor-grabbing transition ${
                      idx === 0
                        ? 'border-gold-500 ring-2 ring-gold-200'
                        : 'border-charcoal-200 hover:border-gold-400'
                    } ${dragOverIdx === idx && dragImageIdx !== idx ? 'scale-105 ring-2 ring-gold-500 border-gold-500' : ''} ${
                      dragImageIdx === idx ? 'opacity-50' : ''
                    }`}
                    title="Drag with your cursor to reorder images"
                  >
                    <Image
                      src={img.image_url}
                      alt={img.filename || `Upload ${idx + 1}`}
                      fill
                      sizes="96px"
                      className="object-cover pointer-events-none"
                    />
                    <div className="absolute top-1 left-1 flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-charcoal-950/80 text-[9px] font-bold text-white pointer-events-none">
                      <GripVertical className="w-2.5 h-2.5 text-gold-300" />
                      <span>{idx === 0 ? 'Primary' : `#${idx + 1}`}</span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemoveUploadedImage(idx);
                      }}
                      className="absolute top-1 right-1 w-5 h-5 bg-red-600 hover:bg-red-700 text-white rounded-full flex items-center justify-center shadow cursor-pointer"
                      title="Remove photo"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Neckline + Sleeve Type */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                Neckline
              </label>
              <input
                type="text"
                value={formData.neckline}
                onChange={(e) => setFormData({ ...formData, neckline: e.target.value })}
                placeholder="e.g. Sweetheart Neck"
                className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                Sleeve Type
              </label>
              <input
                type="text"
                value={formData.sleeve_type}
                onChange={(e) => setFormData({ ...formData, sleeve_type: e.target.value })}
                placeholder="e.g. Bishop Sleeve"
                className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500"
              />
            </div>
          </div>

          {/* ── COLOUR CHIPS ──────────────────────────────────────────────── */}
          <div>
            <label className="block text-xs font-semibold text-charcoal-800 mb-2">
              Available Colours
            </label>
            <div className="flex flex-wrap gap-2 mb-2">
              {colorList.map((c) =>
                editingColor === c ? (
                  <div key={c} className="flex items-center gap-1">
                    <input
                      autoFocus
                      value={editingColorValue}
                      onChange={(e) => setEditingColorValue(e.target.value)}
                      onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => {
                        if (e.key === 'Enter') { e.preventDefault(); handleRenameColor(c); }
                        if (e.key === 'Escape') { setEditingColor(null); setEditingColorValue(''); }
                      }}
                      className="px-2 py-1 text-xs border border-gold-500 rounded focus:outline-none w-36"
                    />
                    <button
                      type="button"
                      onClick={() => handleRenameColor(c)}
                      className="text-[10px] px-2 py-1 bg-gold-600 text-white rounded hover:bg-gold-700"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => { setEditingColor(null); setEditingColorValue(''); }}
                      className="text-[10px] px-1.5 py-1 border border-charcoal-300 rounded hover:bg-charcoal-100"
                    >
                      ✕
                    </button>
                  </div>
                ) : (
                  <span
                    key={c}
                    className="inline-flex items-center gap-1 px-2.5 py-1 bg-charcoal-100 border border-charcoal-300 rounded-full text-xs font-medium text-charcoal-800 cursor-pointer hover:bg-gold-50 hover:border-gold-400 transition"
                    onClick={() => { setEditingColor(c); setEditingColorValue(c); }}
                    title="Click to edit"
                  >
                    {c}
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); handleRemoveColor(c); }}
                      className="ml-0.5 text-charcoal-500 hover:text-red-600 transition"
                      aria-label={`Remove colour ${c}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )
              )}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newColor}
                onChange={(e) => setNewColor(e.target.value)}
                onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => {
                  if (e.key === 'Enter') { e.preventDefault(); handleAddColor(); }
                }}
                placeholder="New colour name…"
                className="flex-1 px-3 py-1.5 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddColor}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-charcoal-900 text-white rounded hover:bg-gold-600 transition"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
          </div>

          {/* ── SIZE CHIPS ────────────────────────────────────────────────── */}
          <div>
            <label className="block text-xs font-semibold text-charcoal-800 mb-2">
              Available Sizes
            </label>
            <div className="flex flex-wrap gap-2 mb-2">
              {sizeList.map((s) =>
                editingSize === s ? (
                  <div key={s} className="flex items-center gap-1">
                    <input
                      autoFocus
                      value={editingSizeValue}
                      onChange={(e) => setEditingSizeValue(e.target.value)}
                      onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => {
                        if (e.key === 'Enter') { e.preventDefault(); handleRenameSize(s); }
                        if (e.key === 'Escape') { setEditingSize(null); setEditingSizeValue(''); }
                      }}
                      className="px-2 py-1 text-xs border border-gold-500 rounded focus:outline-none w-24"
                    />
                    <button
                      type="button"
                      onClick={() => handleRenameSize(s)}
                      className="text-[10px] px-2 py-1 bg-gold-600 text-white rounded hover:bg-gold-700"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => { setEditingSize(null); setEditingSizeValue(''); }}
                      className="text-[10px] px-1.5 py-1 border border-charcoal-300 rounded hover:bg-charcoal-100"
                    >
                      ✕
                    </button>
                  </div>
                ) : (
                  <span
                    key={s}
                    className="inline-flex items-center gap-1 px-2.5 py-1 bg-charcoal-100 border border-charcoal-300 rounded-full text-xs font-medium text-charcoal-800 cursor-pointer hover:bg-gold-50 hover:border-gold-400 transition"
                    onClick={() => { setEditingSize(s); setEditingSizeValue(s); }}
                    title="Click to edit"
                  >
                    {s}
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); handleRemoveSize(s); }}
                      className="ml-0.5 text-charcoal-500 hover:text-red-600 transition"
                      aria-label={`Remove size ${s}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )
              )}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newSize}
                onChange={(e) => setNewSize(e.target.value)}
                onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => {
                  if (e.key === 'Enter') { e.preventDefault(); handleAddSize(); }
                }}
                placeholder="New size…  e.g. XXL"
                className="flex-1 px-3 py-1.5 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddSize}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-charcoal-900 text-white rounded hover:bg-gold-600 transition"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={saving}
            className="w-full py-3 bg-charcoal-900 hover:bg-gold-600 text-white font-bold text-xs uppercase tracking-widest rounded transition flex items-center justify-center gap-2 shadow-sm"
          >
            <CheckCircle className="w-4 h-4" />
            <span>Create &amp; Save Garment Style</span>
          </button>
        </form>
      </div>
    </div>
  );
}
