'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { AdminNav } from '@/components/layout/AdminNav';
import { PerProductPriceControl } from '@/components/admin/PerProductPriceControl';
import { Product, ProductStatus, Category } from '@/types/database';
import {
  ArrowLeft,
  Sparkles,
  CheckCircle,
  AlertTriangle,
  Trash2,
  Plus,
  RefreshCw,
  Eye,
  ShieldCheck,
  Info,
  Layers,
  Save,
  UploadCloud,
  Loader2,
  Pencil,
  X,
  GripVertical,
} from 'lucide-react';

export default function ProductReviewEditPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [dragImageIdx, setDragImageIdx] = useState<number | null>(null);
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);
  const [newColor, setNewColor] = useState('');
  const [newSize, setNewSize] = useState('');
  const [editingColor, setEditingColor] = useState<string | null>(null);
  const [editingColorValue, setEditingColorValue] = useState('');
  const [editingSize, setEditingSize] = useState<string | null>(null);
  const [editingSizeValue, setEditingSizeValue] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imageUploadError, setImageUploadError] = useState<string | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    fetchProduct();
    fetch('/api/categories?active=true', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.categories)) {
          setCategories(data.categories);
        }
      })
      .catch(() => {});
  }, [id]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/products/${id}`, {
        headers: { 'x-user-email': 'admin@iqueenlifestyle.com' },
      });
      if (res.ok) {
        const data = await res.json();
        setProduct(data.product);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleFieldChange = (field: keyof Product, value: any) => {
    if (!product) return;
    setProduct({ ...product, [field]: value });
  };

  const handleSave = async (statusOverride?: ProductStatus) => {
    if (!product) return;
    try {
      setSaving(true);
      const updatedStatus = statusOverride || product.status;
      const res = await fetch(`/api/products/${product.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-user-email': 'admin@iqueenlifestyle.com',
        },
        body: JSON.stringify({
          ...product,
          status: updatedStatus,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setProduct((prev) => (prev ? { ...prev, status: updatedStatus } : null));
        alert(
          statusOverride === 'published'
            ? 'Garment Approved and Published! It is now live in the approved wholesale catalogue.'
            : 'Changes saved successfully.'
        );
        router.push('/admin/products');
      } else {
        alert(data.error || 'Failed to save product changes. Please check server logs.');
      }
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  const rebuildVariants = (colors: string[], sizes: string[]) => {
    if (!product) return;
    const safeColors = colors.length > 0 ? colors : ['Standard'];
    const safeSizes = sizes.length > 0 ? sizes : ['Free Size'];
    const variants = safeColors.flatMap((c) =>
      safeSizes.map((s) => ({
        id: `var-${product.id}-${c}-${s}-${Date.now()}`,
        product_id: product.id,
        color_name: c,
        size: s,
        sku_variant: `${product.sku}-${c.slice(0, 3).toUpperCase()}-${s}`,
        moq: 50,
        in_stock: true,
        created_at: new Date().toISOString(),
      }))
    );
    setProduct({ ...product, variants });
  };

  const getUniqueColors = (): string[] =>
    Array.from(new Set((product?.variants || []).map((v) => v.color_name).filter(Boolean)));

  const getUniqueSizes = (): string[] =>
    Array.from(new Set((product?.variants || []).map((v) => v.size).filter(Boolean)));

  const handleAddColor = () => {
    const trimmed = newColor.trim();
    if (!trimmed || !product) return;
    const colors = getUniqueColors();
    if (!colors.some((c) => c.toLowerCase() === trimmed.toLowerCase())) {
      rebuildVariants([...colors, trimmed], getUniqueSizes());
    }
    setNewColor('');
  };

  const handleRenameColor = (oldColor: string) => {
    const trimmed = editingColorValue.trim();
    if (!trimmed || !product) {
      setEditingColor(null);
      return;
    }
    const colors = getUniqueColors().map((c) => (c === oldColor ? trimmed : c));
    rebuildVariants(Array.from(new Set(colors)), getUniqueSizes());
    setEditingColor(null);
  };

  const handleRemoveColor = (colorToRemove: string) => {
    if (!product) return;
    const colors = getUniqueColors().filter((c) => c !== colorToRemove);
    rebuildVariants(colors, getUniqueSizes());
  };

  const handleAddSize = (sizeToAdd?: string) => {
    const trimmed = (sizeToAdd ?? newSize).trim();
    if (!trimmed || !product) return;
    const sizes = getUniqueSizes();
    if (!sizes.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      rebuildVariants(getUniqueColors(), [...sizes, trimmed]);
    }
    if (!sizeToAdd) setNewSize('');
  };

  const handleRenameSize = (oldSize: string) => {
    const trimmed = editingSizeValue.trim();
    if (!trimmed || !product) {
      setEditingSize(null);
      return;
    }
    const sizes = getUniqueSizes().map((s) => (s === oldSize ? trimmed : s));
    rebuildVariants(getUniqueColors(), Array.from(new Set(sizes)));
    setEditingSize(null);
  };

  const handleRemoveSize = (sizeToRemove: string) => {
    if (!product) return;
    const sizes = getUniqueSizes().filter((s) => s !== sizeToRemove);
    rebuildVariants(getUniqueColors(), sizes);
  };

  const handleReorderImages = (fromIndex: number, toIndex: number) => {
    if (!product || !product.images || fromIndex === toIndex || fromIndex < 0 || toIndex < 0) return;
    const reordered = [...product.images];
    const [moved] = reordered.splice(fromIndex, 1);
    reordered.splice(toIndex, 0, moved);
    const normalized = reordered.map((img, i) => ({
      ...img,
      is_primary: i === 0,
      display_order: i + 1,
    }));
    setProduct({ ...product, images: normalized });
    setActiveImageIndex(toIndex);
  };

  const handleRemoveImage = (index: number) => {
    if (!product || !product.images) return;
    const images = product.images
      .filter((_, i) => i !== index)
      .map((img, i) => ({
        ...img,
        is_primary: i === 0,
        display_order: i + 1,
      }));
    setProduct({ ...product, images });
    if (activeImageIndex >= images.length) {
      setActiveImageIndex(Math.max(0, images.length - 1));
    }
  };

  /** Upload one or more real image files from admin's computer to this product */
  const handleUploadImageFiles = async (files: FileList | null) => {
    if (!product || !files || files.length === 0) return;
    setUploadingImage(true);
    setImageUploadError(null);
    try {
      const currentImages = [...(product.images || [])];
      const appendedImages = [...currentImages];

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const fd = new FormData();
        fd.append('image', file);
        fd.append('is_primary', String(appendedImages.length === 0));

        const res = await fetch(`/api/products/${product.id}/images`, {
          method: 'POST',
          headers: { 'x-user-email': 'admin@iqueenlifestyle.com' },
          body: fd,
        });
        const data = await res.json();
        if (res.ok && data.image) {
          appendedImages.push({
            ...data.image,
            is_primary: appendedImages.length === 0,
            display_order: appendedImages.length + 1,
          });
        } else {
          setImageUploadError(data.error || `Failed to upload "${file.name}".`);
        }
      }

      setProduct((prev) => (prev ? { ...prev, images: appendedImages } : null));
    } catch (err: any) {
      setImageUploadError(err.message);
    } finally {
      setUploadingImage(false);
    }
  };

  const handleDeleteProduct = async () => {
    if (!product) return;
    if (!confirm('Are you sure you want to reject this extraction and delete the product?')) return;
    await fetch(`/api/products/${product.id}`, {
      method: 'DELETE',
      headers: { 'x-user-email': 'admin@iqueenlifestyle.com' },
    });
    router.push('/admin/products');
  };

  if (loading) {
    return (
      <div className="space-y-6 pb-20">
        <AdminNav />
        <div className="py-20 text-center text-xs text-charcoal-500">
          Loading AI review interface...
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="space-y-6 pb-20">
        <AdminNav />
        <div className="py-20 text-center space-y-3">
          <h2 className="font-serif text-2xl font-bold">Product Not Found</h2>
          <Link href="/admin/products" className="text-xs text-gold-700 underline">
            Back to Products
          </Link>
        </div>
      </div>
    );
  }

  const images = product.images || [];
  const activeImage = images[activeImageIndex]?.image_url || '';
  const metadata = product.ai_metadata;

  return (
    <div className="space-y-6 pb-20">
      <AdminNav />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 pt-4">
        {/* Top Breadcrumb & Status Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <Link
              href="/admin/products"
              className="inline-flex items-center gap-1.5 text-xs text-charcoal-600 hover:text-gold-700 font-medium transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Products List
            </Link>
            <div className="flex items-center gap-3">
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal-900">
                AI Extraction Review: {product.sku}
              </h1>
              <span
                className={`text-[10px] font-bold px-3 py-1 rounded-full uppercase ${
                  product.status === 'published'
                    ? 'bg-emerald-100 text-emerald-800'
                    : product.status === 'pending_review'
                    ? 'bg-gold-100 text-gold-900 border border-gold-300'
                    : 'bg-charcoal-100 text-charcoal-700'
                }`}
              >
                {product.status.replace('_', ' ')}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handleSave('draft')}
              disabled={saving}
              className="px-4 py-2 bg-charcoal-100 hover:bg-charcoal-200 text-charcoal-800 text-xs font-semibold uppercase tracking-wider rounded transition flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Draft</span>
            </button>

            <button
              onClick={() => handleSave('published')}
              disabled={saving}
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold uppercase tracking-wider rounded transition flex items-center gap-1.5 shadow-sm"
            >
              <CheckCircle className="w-4 h-4" />
              <span>Approve & Publish</span>
            </button>

            <button
              onClick={handleDeleteProduct}
              className="p-2 text-charcoal-400 hover:text-red-600 rounded hover:bg-red-50 transition"
              title="Reject AI Extraction"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* AI Warnings / Missing Specifications Banner */}
        {metadata?.warnings && metadata.warnings.length > 0 && (
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-300 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-900">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              <span>AI Validation Flagged {metadata.warnings.length} Item(s) For Verification:</span>
            </div>
            <ul className="list-disc pl-5 text-xs text-amber-800 space-y-1">
              {metadata.warnings.map((w, idx) => (
                <li key={idx}>{w}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Potential Duplicate Products Alert */}
        {metadata?.duplicate_matches && metadata.duplicate_matches.length > 0 && (
          <div className="p-4 rounded-xl bg-blue-50 border border-blue-300 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-blue-900">
              <Info className="w-4 h-4 text-blue-600" />
              <span>Duplicate Product Detection:</span>
            </div>
            <p className="text-xs text-blue-800">
              This garment shares visual or textual characteristics with existing product:{' '}
              <strong>{metadata.duplicate_matches[0].title}</strong> (SKU: {metadata.duplicate_matches[0].sku}) with{' '}
              {Math.round(metadata.duplicate_matches[0].similarity_score * 100)}% match. You can edit this SKU or merge attributes.
            </p>
          </div>
        )}

        {/* Split Screen Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Side: Images & Gallery Management */}
          <div className="lg:col-span-5 bg-white p-6 rounded-xl border border-charcoal-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg font-bold text-charcoal-900">
                Garment Photographs ({images.length})
              </h3>
              <span className="text-[10px] text-charcoal-500 uppercase font-semibold">
                Drag or reorder
              </span>
            </div>

            {/* Main Preview */}
            <div className="relative h-96 sm:h-[460px] bg-champagne-50/40 rounded-lg overflow-hidden border border-charcoal-200">
              {activeImage ? (
                <Image
                  src={activeImage}
                  alt={product.title}
                  fill
                  className="object-contain p-1"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-charcoal-400">
                  <UploadCloud className="w-10 h-10" />
                  <span className="text-xs font-medium">No image yet — upload below</span>
                </div>
              )}
              <div className="absolute top-3 left-3 bg-charcoal-950/80 text-gold-300 font-mono text-[10px] font-bold px-2 py-0.5 rounded">
                Photo {images.length > 0 ? activeImageIndex + 1 : 0} of {images.length}
              </div>
            </div>

            {/* Thumbnail selector (Drag with cursor to reorder; #1 is Primary) */}
            <div className="flex items-center gap-2.5 overflow-x-auto pb-2 pt-1">
              {images.filter((img) => img.image_url).map((img, idx) => (
                <div
                  key={img.id || idx}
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
                  className={`relative group/thumb flex-shrink-0 cursor-grab active:cursor-grabbing transition ${
                    dragOverIdx === idx && dragImageIdx !== idx ? 'scale-105 ring-2 ring-gold-500 rounded' : ''
                  } ${dragImageIdx === idx ? 'opacity-50' : ''}`}
                  title="Drag with cursor to reorder (#1 is Primary)"
                >
                  <button
                    type="button"
                    onClick={() => setActiveImageIndex(idx)}
                    className={`relative w-16 h-20 rounded border-2 overflow-hidden transition ${
                      activeImageIndex === idx
                        ? 'border-gold-500 ring-2 ring-gold-200'
                        : idx === 0
                        ? 'border-gold-400'
                        : 'border-charcoal-200 opacity-80 hover:opacity-100'
                    }`}
                  >
                    <Image
                      src={img.image_url}
                      alt={`View ${idx + 1}`}
                      fill
                      className="object-contain bg-white pointer-events-none"
                    />
                    <span className="absolute bottom-0 inset-x-0 bg-charcoal-950/75 text-[9px] font-bold text-white py-0.5 flex items-center justify-center gap-0.5 pointer-events-none">
                      <GripVertical className="w-2.5 h-2.5 text-gold-300" />
                      {idx === 0 ? 'Primary' : `#${idx + 1}`}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveImage(idx);
                    }}
                    className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-600 text-white rounded-full flex items-center justify-center text-xs opacity-90 sm:opacity-0 sm:group-hover/thumb:opacity-100 transition shadow"
                    title="Remove photo"
                  >
                    &times;
                  </button>
                </div>
              ))}
            </div>

            {/* Upload Product Photos (No URL link input) */}
            <div className="pt-2 border-t border-charcoal-100 space-y-2">
              <label className="text-xs font-semibold text-charcoal-800 block">
                Upload Product Photos from Computer:
              </label>
              <label className={`flex items-center justify-center gap-2 px-3 py-3 border-2 border-dashed rounded-lg cursor-pointer transition text-xs font-medium ${
                uploadingImage
                  ? 'border-gold-300 bg-gold-50 text-gold-700'
                  : 'border-charcoal-300 hover:border-gold-400 bg-charcoal-50/40 text-charcoal-700 hover:text-gold-700'
              }`}>
                {uploadingImage ? (
                  <><Loader2 className="w-4 h-4 animate-spin text-gold-600" /> Uploading image(s)...</>
                ) : (
                  <><UploadCloud className="w-4 h-4 text-gold-600" /> Click to upload JPG, PNG, or WebP (multi-select)</>
                )}
                <input
                  type="file"
                  multiple
                  accept=".jpg,.jpeg,.png,.webp"
                  disabled={uploadingImage}
                  onChange={(e) => {
                    handleUploadImageFiles(e.target.files);
                    e.target.value = '';
                  }}
                  className="hidden"
                />
              </label>
              <p className="text-[10px] text-charcoal-500">
                1st photo is automatically Primary. Drag thumbnails with your cursor to move any photo ahead of #1.
              </p>
              {imageUploadError && (
                <div className="text-[11px] text-red-700 mt-1 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" /> {imageUploadError}
                </div>
              )}
            </div>
          </div>

          {/* Right Side: Editable Product Specifications with AI Provenance */}
          <div className="lg:col-span-7 bg-white p-6 rounded-xl border border-charcoal-200 shadow-xs space-y-6">
            <div className="flex items-center justify-between border-b border-charcoal-100 pb-3">
              <h3 className="font-serif text-lg font-bold text-charcoal-900">
                Extracted Product Specifications
              </h3>
              {typeof metadata?.overall_confidence === 'number' && !Number.isNaN(metadata.overall_confidence) && (
                <div className="text-xs text-charcoal-600">
                  Overall Confidence:{' '}
                  <strong className="text-gold-700">
                    {Math.round(metadata.overall_confidence * 100)}%
                  </strong>
                </div>
              )}
            </div>

            {/* SKU and Title */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-charcoal-800">
                    SKU Code *
                  </label>
                  <span className="text-[10px] font-mono text-gold-700 font-bold">
                    Suggested
                  </span>
                </div>
                <input
                  type="text"
                  value={product.sku}
                  onChange={(e) => handleFieldChange('sku', e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none font-mono font-bold"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-charcoal-800 block mb-1">
                  Product Title *
                </label>
                <input
                  type="text"
                  value={product.title}
                  onChange={(e) => handleFieldChange('title', e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none font-bold"
                />
              </div>
            </div>

            {/* Category & Subcategory */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-charcoal-800 block mb-1">
                  Category *
                </label>
                <select
                  value={product.category}
                  onChange={(e) => handleFieldChange('category', e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none bg-white"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.name}>
                      {cat.name}
                    </option>
                  ))}
                  {product.category &&
                    !categories.some(
                      (c) => c.name.toLowerCase() === product.category.trim().toLowerCase()
                    ) && (
                      <option value={product.category}>
                        {product.category} (Inactive)
                      </option>
                    )}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-charcoal-800 block mb-1">
                  Subcategory
                </label>
                <input
                  type="text"
                  value={product.subcategory || ''}
                  onChange={(e) => handleFieldChange('subcategory', e.target.value)}
                  placeholder="e.g. Cocktail & Evening, Daywear"
                  className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="text-xs font-semibold text-charcoal-800 block mb-1">
                Commercial Description & Tech Pack Summary
              </label>
              <textarea
                rows={3}
                value={product.description}
                onChange={(e) => handleFieldChange('description', e.target.value)}
                className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none leading-relaxed"
              />
            </div>

            {/* Fabric with AI provenance badge */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-charcoal-800">
                  Fabric Composition *
                </label>
                {metadata?.fields?.fabric && (
                  <span className="text-[10px] px-2 py-0.5 rounded bg-champagne-100 text-gold-900 font-semibold">
                    {metadata.fields.fabric.source.replace('_', ' ')} (
                    {Math.round(metadata.fields.fabric.confidence * 100)}%)
                  </span>
                )}
              </div>
              <input
                type="text"
                value={product.fabric}
                onChange={(e) => handleFieldChange('fabric', e.target.value)}
                className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none"
              />
            </div>

            {/* Per-Product Custom Price Toggle (Default OFF) */}
            <PerProductPriceControl
              showPrice={Boolean(product.show_price)}
              price={product.wholesale_price || ''}
              currency={product.price_currency || 'INR'}
              onToggleShowPrice={(next) => handleFieldChange('show_price', next)}
              onChangePrice={(val) => handleFieldChange('wholesale_price', val)}
              onChangeCurrency={(val) => handleFieldChange('price_currency', val)}
            />

            {/* Style details: Neckline & Sleeve Type */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-charcoal-800 block mb-1">
                  Neckline
                </label>
                <input
                  type="text"
                  value={product.neckline || ''}
                  onChange={(e) => handleFieldChange('neckline', e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-charcoal-800 block mb-1">
                  Sleeve Type
                </label>
                <input
                  type="text"
                  value={product.sleeve_type || ''}
                  onChange={(e) => handleFieldChange('sleeve_type', e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Colors & Sizes Management (Add, Edit, Remove) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">

              {/* ── COLOURS ─────────────────────────────────────────────── */}
              <div className="p-3.5 rounded-lg border border-gold-300 bg-champagne-50/40 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-charcoal-800">
                    Available Colours
                  </label>
                  <span className="text-[10px] text-gold-700 font-semibold flex items-center gap-1">
                    <Pencil className="w-3 h-3" /> click chip to edit
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 min-h-[2rem]">
                  {getUniqueColors().length === 0 && (
                    <span className="text-[11px] text-charcoal-400 italic">No colours yet — add one below</span>
                  )}
                  {getUniqueColors().map((col) =>
                    editingColor === col ? (
                      <div key={col} className="inline-flex items-center gap-1 bg-white border-2 border-gold-500 rounded-full px-2 py-0.5 shadow-sm">
                        <input
                          type="text"
                          value={editingColorValue}
                          onChange={(e) => setEditingColorValue(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') { e.preventDefault(); handleRenameColor(col); }
                            else if (e.key === 'Escape') { setEditingColor(null); }
                          }}
                          autoFocus
                          className="w-28 text-xs text-charcoal-900 focus:outline-none bg-transparent"
                        />
                        <button
                          type="button"
                          onClick={() => handleRenameColor(col)}
                          className="text-[10px] font-bold text-emerald-700 hover:text-emerald-800 px-1 whitespace-nowrap"
                        >
                          ✓ Save
                        </button>
                        <button type="button" onClick={() => setEditingColor(null)}>
                          <X className="w-3 h-3 text-charcoal-400 hover:text-red-500" />
                        </button>
                      </div>
                    ) : (
                      <span
                        key={col}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-charcoal-300 hover:border-gold-500 hover:bg-gold-50 text-charcoal-800 text-xs font-medium cursor-pointer transition group/chip"
                        onClick={() => { setEditingColor(col); setEditingColorValue(col); }}
                        title="Click to rename"
                      >
                        <Pencil className="w-2.5 h-2.5 text-charcoal-400 group-hover/chip:text-gold-600 transition" />
                        {col}
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); handleRemoveColor(col); }}
                          className="ml-0.5 text-charcoal-400 hover:text-red-600 transition"
                          title="Remove"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    )
                  )}
                </div>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={newColor}
                    onChange={(e) => setNewColor(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddColor(); } }}
                    placeholder="e.g. Midnight Navy, Rose Gold…"
                    className="flex-1 px-2.5 py-1.5 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none bg-white"
                  />
                  <button
                    type="button"
                    onClick={handleAddColor}
                    className="px-3 py-1.5 bg-charcoal-900 hover:bg-gold-600 text-white text-xs font-semibold rounded transition inline-flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add
                  </button>
                </div>
              </div>

              {/* ── SIZES ───────────────────────────────────────────────── */}
              <div className="p-3.5 rounded-lg border border-charcoal-300 bg-charcoal-50/50 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-charcoal-800">
                    Available Sizes
                  </label>
                  <span className="text-[10px] text-gold-700 font-semibold flex items-center gap-1">
                    <Pencil className="w-3 h-3" /> click chip to edit
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 min-h-[2rem]">
                  {getUniqueSizes().length === 0 && (
                    <span className="text-[11px] text-charcoal-400 italic">No sizes yet — add one below</span>
                  )}
                  {getUniqueSizes().map((sz) =>
                    editingSize === sz ? (
                      <div key={sz} className="inline-flex items-center gap-1 bg-white border-2 border-gold-500 rounded-full px-2 py-0.5 shadow-sm">
                        <input
                          type="text"
                          value={editingSizeValue}
                          onChange={(e) => setEditingSizeValue(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') { e.preventDefault(); handleRenameSize(sz); }
                            else if (e.key === 'Escape') { setEditingSize(null); }
                          }}
                          autoFocus
                          className="w-16 text-xs text-charcoal-900 focus:outline-none bg-transparent"
                        />
                        <button
                          type="button"
                          onClick={() => handleRenameSize(sz)}
                          className="text-[10px] font-bold text-emerald-700 hover:text-emerald-800 px-1"
                        >
                          ✓ Save
                        </button>
                        <button type="button" onClick={() => setEditingSize(null)}>
                          <X className="w-3 h-3 text-charcoal-400 hover:text-red-500" />
                        </button>
                      </div>
                    ) : (
                      <span
                        key={sz}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-charcoal-300 hover:border-gold-500 hover:bg-gold-50 text-charcoal-800 text-xs font-medium cursor-pointer transition group/chip"
                        onClick={() => { setEditingSize(sz); setEditingSizeValue(sz); }}
                        title="Click to rename"
                      >
                        <Pencil className="w-2.5 h-2.5 text-charcoal-400 group-hover/chip:text-gold-600 transition" />
                        {sz}
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); handleRemoveSize(sz); }}
                          className="ml-0.5 text-charcoal-400 hover:text-red-600 transition"
                          title="Remove"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    )
                  )}
                </div>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={newSize}
                    onChange={(e) => setNewSize(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddSize(); } }}
                    placeholder="e.g. XS, S, M, L, XL, XXL…"
                    className="flex-1 px-2.5 py-1.5 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddSize()}
                    className="px-3 py-1.5 bg-charcoal-900 hover:bg-gold-600 text-white text-xs font-semibold rounded transition inline-flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add
                  </button>
                </div>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="pt-4 border-t border-charcoal-100 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => handleSave('draft')}
                disabled={saving}
                className="px-5 py-2.5 bg-charcoal-800 hover:bg-charcoal-700 text-white text-xs font-semibold uppercase tracking-wider rounded transition"
              >
                Save as Draft
              </button>

              <button
                type="button"
                onClick={() => handleSave('published')}
                disabled={saving}
                className="px-6 py-2.5 bg-gold-500 hover:bg-gold-600 text-charcoal-950 font-bold text-xs uppercase tracking-wider rounded transition flex items-center gap-1.5 shadow-sm"
              >
                <CheckCircle className="w-4 h-4" />
                <span>Approve & Publish to Buyers</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
