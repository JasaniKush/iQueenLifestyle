'use client';

import React, { useState, KeyboardEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { AdminNav } from '@/components/layout/AdminNav';
import { ArrowLeft, CheckCircle, X, Plus } from 'lucide-react';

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
    garment_length: '',
    fit_type: 'Regular Tailored',
    bust_measurements: 'S: 88cm | M: 92cm | L: 96cm',
    waist_measurements: 'S: 68cm | M: 72cm | L: 76cm',
    hip_measurements: 'S: 96cm | M: 100cm | L: 104cm',
    measurement_unit: 'cm' as const,
    status: 'published' as 'published' | 'draft' | 'pending_review',
    is_featured: false,
    imageUrl: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?q=80&w=1000',
  });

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

  // ── Submit ──────────────────────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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
          garment_length: formData.garment_length,
          fit_type: formData.fit_type,
          bust_measurements: formData.bust_measurements,
          waist_measurements: formData.waist_measurements,
          hip_measurements: formData.hip_measurements,
          measurement_unit: formData.measurement_unit,
          status: formData.status,
          is_featured: formData.is_featured,
          images: [
            {
              id: `img-${Date.now()}`,
              product_id: '',
              image_url: formData.imageUrl,
              is_primary: true,
              display_order: 1,
            },
          ],
          variants,
        }),
      });

      if (res.ok) {
        alert('Product created successfully!');
        router.push('/admin/products');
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
                className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none bg-white"
              >
                <option value="Dresses">Dresses</option>
                <option value="Co-ord Sets">Co-ord Sets</option>
                <option value="Tops &amp; Blouses">Tops &amp; Blouses</option>
                <option value="Jumpsuits">Jumpsuits</option>
                <option value="Outerwear">Outerwear</option>
                <option value="Skirts &amp; Trousers">Skirts &amp; Trousers</option>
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

          {/* Fabric + Image URL */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                Fabric &amp; GSM *
              </label>
              <input
                type="text"
                required
                value={formData.fabric}
                onChange={(e) => setFormData({ ...formData, fabric: e.target.value })}
                placeholder="e.g. 100% Linen (210 GSM)"
                className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                Primary Image URL *
              </label>
              <input
                type="text"
                required
                value={formData.imageUrl}
                onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Neckline + Sleeve + Garment Length */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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

            <div>
              <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                Garment Length
              </label>
              <input
                type="text"
                value={formData.garment_length}
                onChange={(e) => setFormData({ ...formData, garment_length: e.target.value })}
                placeholder="e.g. 120 cm (Midi)"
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
