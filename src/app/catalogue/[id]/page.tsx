'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { notFound, useParams } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { useRfq } from '@/lib/rfq-context';
import { Product } from '@/types/database';
import {
  ArrowLeft,
  ShoppingBag,
  MessageSquare,
  ShieldAlert,
  CheckCircle,
  Lock,
  Layers,
  Ruler,
  Info,
  Check,
  Send,
} from 'lucide-react';

export default function ProductDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const { user, isAdmin, isApprovedBuyer } = useAuth();
  const { addItem } = useRfq();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  // Variant selections
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(50);
  const [targetPriceNote, setTargetPriceNote] = useState<string>('');
  const [addedToast, setAddedToast] = useState(false);

  useEffect(() => {
    fetchProduct();
  }, [id, user]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/products/${id}`, {
        headers: user?.email ? { 'x-user-email': user.email } : {},
      });

      if (res.ok) {
        const data = await res.json();
        setProduct(data.product);

        // Pre-select first color & size
        if (data.product?.variants?.length > 0) {
          setSelectedColor(data.product.variants[0].color_name);
          setSelectedSize(data.product.variants[0].size);
          setQuantity(data.product.variants[0].moq || 50);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-12 h-12 border-4 border-gold-500 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs text-charcoal-500">Loading garment specifications...</p>
      </div>
    );
  }

  const isRestricted = !isAdmin && !isApprovedBuyer;

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <Layers className="w-12 h-12 text-charcoal-400 mx-auto" />
        <h2 className="font-serif text-2xl font-bold text-charcoal-800">
          Garment Not Found
        </h2>
        <p className="text-xs text-charcoal-500">
          The requested product may have been archived or requires verified buyer credentials.
        </p>
        <Link
          href="/catalogue"
          className="inline-flex items-center gap-1.5 text-xs text-gold-700 font-semibold"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Catalogue
        </Link>
      </div>
    );
  }

  const images = product.images || [];
  const activeImage = images[selectedImageIndex]?.image_url || 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=1000';

  const colors = Array.from(new Set(product.variants?.map((v) => v.color_name) || ['Black', 'Emerald', 'Champagne']));
  const sizes = Array.from(new Set(product.variants?.map((v) => v.size) || ['S', 'M', 'L', 'XL']));

  const handleAddToRfq = () => {
    if (!selectedColor || !selectedSize || quantity <= 0) {
      alert('Please select a color, size, and valid quantity.');
      return;
    }

    addItem({
      productId: product.id,
      product,
      color: selectedColor,
      size: selectedSize,
      quantity,
      targetPriceNote,
    });

    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 3000);
  };

  const getWhatsAppProductLink = () => {
    const phoneNumber = '+919820012345';
    let text = `*iQueen Lifestyle — Wholesale RFQ*\n`;
    text += `Style: *${product.title}* (SKU: ${product.sku})\n`;
    text += `Category: ${product.category}\n`;
    text += `Fabric: ${product.fabric}\n`;
    if (selectedColor) text += `Color: ${selectedColor}\n`;
    if (selectedSize) text += `Size: ${selectedSize}\n`;
    text += `Requested Quantity: ${quantity} pcs\n`;
    if (targetPriceNote) text += `Note: ${targetPriceNote}\n`;
    text += `\nPlease provide FOB/CIF Mumbai pricing and available production slots.`;
    return `https://wa.me/${phoneNumber.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(text)}`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Back button */}
      <Link
        href="/catalogue"
        className="inline-flex items-center gap-1.5 text-xs text-charcoal-600 hover:text-gold-700 font-medium transition"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Catalogue
      </Link>

      {/* Main Product Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Left: Image Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative h-[540px] sm:h-[620px] bg-charcoal-100 rounded-xl overflow-hidden border border-charcoal-200 shadow-luxury">
            <Image
              src={activeImage}
              alt={product.title}
              fill
              priority
              className="object-cover"
            />
            <div className="absolute top-4 left-4 bg-charcoal-900/80 backdrop-blur-xs text-gold-300 font-mono text-xs font-bold px-3 py-1 rounded">
              SKU: {product.sku}
            </div>
            <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-xs text-charcoal-900 text-xs font-semibold px-3 py-1 rounded uppercase tracking-wider">
              {product.category}
            </div>
          </div>

          {/* Thumbnails */}
          {images.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-2">
              {images.map((img, idx) => (
                <button
                  key={img.id || idx}
                  onClick={() => setSelectedImageIndex(idx)}
                  className={`relative w-20 h-24 rounded-lg overflow-hidden border-2 transition flex-shrink-0 ${
                    selectedImageIndex === idx
                      ? 'border-gold-500 ring-2 ring-gold-200'
                      : 'border-charcoal-200 opacity-70 hover:opacity-100'
                  }`}
                >
                  <Image
                    src={img.image_url}
                    alt={`${product.title} view ${idx + 1}`}
                    fill
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Product Details & RFQ Form */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-2 border-b border-charcoal-100 pb-5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-widest2 text-gold-700 font-bold">
                {product.subcategory || product.category}
              </span>
              <span className="text-[10px] bg-champagne-100 text-charcoal-800 font-mono font-semibold px-2 py-0.5 rounded">
                MOQ: {product.variants?.[0]?.moq || 50} pcs/color
              </span>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal-900">
              {product.title}
            </h1>

            <p className="text-xs sm:text-sm text-charcoal-600 leading-relaxed pt-2">
              {product.description}
            </p>
          </div>

          {/* Gated Access Banner */}
          {isRestricted ? (
            <div className="p-6 rounded-xl bg-amber-50 border border-amber-200 space-y-4">
              <div className="flex items-start gap-3">
                <Lock className="w-5 h-5 text-amber-700 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-bold text-amber-900">
                    Restricted Wholesale Technical Specifications
                  </h3>
                  <p className="text-xs text-amber-800 mt-1">
                    Garment measurement tables, tech-pack grading, and interactive bulk quotation cart are restricted to approved wholesale accounts.
                  </p>
                </div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <Link
                  href="/register"
                  className="px-5 py-2.5 bg-charcoal-900 text-white rounded text-xs font-semibold hover:bg-gold-600 transition text-center"
                >
                  Apply as Wholesale Buyer
                </Link>
                <Link
                  href="/login"
                  className="px-5 py-2.5 bg-white text-charcoal-900 border border-charcoal-300 rounded text-xs font-semibold hover:bg-charcoal-100 transition text-center"
                >
                  Sign In to Unlocked Account
                </Link>
              </div>
            </div>
          ) : (
            /* Unlocked Wholesale Quote Matrix */
            <div className="p-6 rounded-xl bg-champagne-50/50 border border-gold-200 space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-lg font-bold text-charcoal-900">
                  Configure Wholesale Quotation
                </h3>
                <span className="text-[10px] text-gold-700 uppercase tracking-wider font-bold">
                  B2B Trade Pricing
                </span>
              </div>

              {/* Color Selector */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-charcoal-800 block">
                  Select Production Color: <span className="text-gold-700">{selectedColor}</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {colors.map((c) => (
                    <button
                      key={c}
                      onClick={() => setSelectedColor(c)}
                      className={`text-xs px-3 py-1.5 rounded border transition font-medium ${
                        selectedColor === c
                          ? 'border-gold-600 bg-gold-500 text-charcoal-950 font-bold shadow-xs'
                          : 'border-charcoal-300 bg-white text-charcoal-700 hover:border-gold-400'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              {/* Size Selector */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-charcoal-800 block">
                  Select Size Grading: <span className="text-gold-700">{selectedSize}</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {sizes.map((s) => (
                    <button
                      key={s}
                      onClick={() => setSelectedSize(s)}
                      className={`text-xs px-3.5 py-1.5 rounded border transition font-medium ${
                        selectedSize === s
                          ? 'border-charcoal-900 bg-charcoal-900 text-white font-bold'
                          : 'border-charcoal-300 bg-white text-charcoal-700 hover:border-gold-400'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quantity */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-charcoal-800 block mb-1">
                    Required Quantity (pcs) *
                  </label>
                  <input
                    type="number"
                    min="10"
                    step="10"
                    value={quantity}
                    onChange={(e) => setQuantity(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded bg-white font-semibold focus:border-gold-500 focus:outline-none"
                  />
                  <span className="text-[10px] text-charcoal-500">
                    Standard MOQ: {product.variants?.[0]?.moq || 50} pcs
                  </span>
                </div>

                <div>
                  <label className="text-xs font-semibold text-charcoal-800 block mb-1">
                    Target Price / Label Note
                  </label>
                  <input
                    type="text"
                    value={targetPriceNote}
                    onChange={(e) => setTargetPriceNote(e.target.value)}
                    placeholder="e.g. FOB $35 / Custom hangtags"
                    className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded bg-white focus:border-gold-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <button
                  onClick={handleAddToRfq}
                  className="flex-1 py-3 bg-charcoal-900 hover:bg-charcoal-800 text-white font-semibold text-xs tracking-wider uppercase rounded transition flex items-center justify-center gap-2 shadow-sm"
                >
                  <ShoppingBag className="w-4 h-4 text-gold-400" />
                  <span>Add to Wholesale RFQ</span>
                </button>

                <a
                  href={getWhatsAppProductLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-3 px-5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs tracking-wider uppercase rounded transition flex items-center justify-center gap-2 shadow-sm"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>WhatsApp Quote</span>
                </a>
              </div>

              {addedToast && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded text-xs text-emerald-800 flex items-center gap-2 animate-in fade-in">
                  <Check className="w-4 h-4 text-emerald-600" />
                  Added {quantity} pcs of {product.title} ({selectedColor}, Size {selectedSize}) to your quotation cart.
                </div>
              )}
            </div>
          )}

          {/* Technical Specifications Table */}
          <div className="space-y-4 pt-2">
            <h3 className="font-serif text-xl font-bold text-charcoal-900 flex items-center gap-2">
              <Ruler className="w-4 h-4 text-gold-600" />
              Technical Garment Specifications
            </h3>

            <div className="border border-charcoal-200 rounded-lg overflow-hidden text-xs">
              <table className="w-full divide-y divide-charcoal-200">
                <tbody className="divide-y divide-charcoal-100">
                  <tr className="bg-charcoal-50/50">
                    <td className="px-4 py-2.5 font-semibold text-charcoal-700 w-1/3">Fabric & GSM</td>
                    <td className="px-4 py-2.5 text-charcoal-900">{product.fabric}</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 font-semibold text-charcoal-700">Neckline</td>
                    <td className="px-4 py-2.5 text-charcoal-900">{product.neckline || 'As Illustrated'}</td>
                  </tr>
                  <tr className="bg-charcoal-50/50">
                    <td className="px-4 py-2.5 font-semibold text-charcoal-700">Sleeve Type & Length</td>
                    <td className="px-4 py-2.5 text-charcoal-900">
                      {product.sleeve_type} {product.sleeve_length ? `(${product.sleeve_length})` : ''}
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 font-semibold text-charcoal-700">Garment Length / Silhouette</td>
                    <td className="px-4 py-2.5 text-charcoal-900">
                      {product.garment_length || 'Standard'} • {product.fit_type || 'Regular Fit'}
                    </td>
                  </tr>
                  <tr className="bg-charcoal-50/50">
                    <td className="px-4 py-2.5 font-semibold text-charcoal-700">Pattern & Weave</td>
                    <td className="px-4 py-2.5 text-charcoal-900">{product.pattern || 'Solid'}</td>
                  </tr>

                  {/* Measurements */}
                  {!isRestricted && (
                    <>
                      <tr>
                        <td className="px-4 py-2.5 font-semibold text-charcoal-700">Bust Measurements</td>
                        <td className="px-4 py-2.5 text-charcoal-900">
                          {product.bust_measurements || 'Graded export size scale (S to XL)'}
                        </td>
                      </tr>
                      <tr className="bg-charcoal-50/50">
                        <td className="px-4 py-2.5 font-semibold text-charcoal-700">Waist Measurements</td>
                        <td className="px-4 py-2.5 text-charcoal-900">
                          {product.waist_measurements || 'Graded export size scale'}
                        </td>
                      </tr>
                      <tr>
                        <td className="px-4 py-2.5 font-semibold text-charcoal-700">Hip Measurements</td>
                        <td className="px-4 py-2.5 text-charcoal-900">
                          {product.hip_measurements || 'Graded export size scale'}
                        </td>
                      </tr>
                      <tr className="bg-charcoal-50/50">
                        <td className="px-4 py-2.5 font-semibold text-charcoal-700">Grading Standard</td>
                        <td className="px-4 py-2.5 text-charcoal-900">
                          Metric ({product.measurement_unit}) / UK & EU Standard Grade
                        </td>
                      </tr>
                    </>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
