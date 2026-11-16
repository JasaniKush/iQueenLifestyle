'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { AdminNav } from '@/components/layout/AdminNav';
import { ArrowLeft, Save, Plus, Trash2, CheckCircle } from 'lucide-react';

export default function NewProductPage() {
  const router = useRouter();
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
    status: 'published' as const,
    is_featured: false,
    imageUrl: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?q=80&w=1000',
    colors: 'Emerald Noir, Champagne Gold',
    sizes: 'XS, S, M, L, XL',
  });

  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      const colorList = formData.colors.split(',').map((c) => c.trim()).filter(Boolean);
      const sizeList = formData.sizes.split(',').map((s) => s.trim()).filter(Boolean);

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
    } catch (err: any) {
      alert(err.message);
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
                <option value="Tops & Blouses">Tops & Blouses</option>
                <option value="Jumpsuits">Jumpsuits</option>
                <option value="Outerwear">Outerwear</option>
                <option value="Skirts & Trousers">Skirts & Trousers</option>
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
                placeholder="e.g. Cocktail & Evening"
                className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                Publication Status *
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none bg-white font-semibold"
              >
                <option value="published">Published (Live to Approved Buyers)</option>
                <option value="draft">Draft (Private to Admins)</option>
                <option value="pending_review">Pending Review</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-charcoal-800 mb-1">
              Description & Tech Pack Notes *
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                Fabric & GSM *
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                Color Options (Comma-separated)
              </label>
              <input
                type="text"
                value={formData.colors}
                onChange={(e) => setFormData({ ...formData, colors: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                Size Range (Comma-separated)
              </label>
              <input
                type="text"
                value={formData.sizes}
                onChange={(e) => setFormData({ ...formData, sizes: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-3 bg-charcoal-900 hover:bg-gold-600 text-white font-bold text-xs uppercase tracking-widest rounded transition flex items-center justify-center gap-2 shadow-sm"
          >
            <CheckCircle className="w-4 h-4" />
            <span>Create & Save Garment Style</span>
          </button>
        </form>
      </div>
    </div>
  );
}
