'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { useRfq } from '@/lib/rfq-context';
import { Product } from '@/types/database';
import {
  ArrowLeft,
  ArrowRight,
  ShoppingBag,
  MessageSquare,
  Lock,
  Layers,
  Ruler,
  Check,
  Globe,
  Sparkles,
} from 'lucide-react';

export default function ProductDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const { user, isAdmin, isApprovedBuyer } = useAuth();
  const { items, addItem, addItems, openCart, totalUnits, moqStatus } = useRfq();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  // Multi-color & Variant selections
  const [colorQuantities, setColorQuantities] = useState<Record<string, number>>({});
  const [selectedSize, setSelectedSize] = useState<string>('M');
  const [targetPriceNote, setTargetPriceNote] = useState<string>('');
  const [addedToast, setAddedToast] = useState<string | null>(null);

  // Instantly clear any added notification if this product is removed from the cart
  useEffect(() => {
    if (!product?.id) return;
    const isProductInCart = items.some((i) => i.productId === product.id);
    if (!isProductInCart) {
      setAddedToast(null);
    }
  }, [items, product?.id]);

  useEffect(() => {
    if (id) {
      fetchProduct();
    }
  }, [id]);

  const fetchProduct = async () => {
    try {
      if (!product) {
        setLoading(true);
      }
      const res = await fetch(`/api/products/${id}`);

      if (res.ok) {
        const data = await res.json();
        setProduct(data.product);

        // Extract actual available colours
        const vColors = Array.from(new Set(
          (data.product?.variants || []).map((v: any) => v.color_name).filter(Boolean).concat(
            data.product?.colour ? data.product.colour.split(/[,/]/).map((s: string) => s.trim()) : []
          )
        )) as string[];
        const vSizes = Array.from(new Set(data.product?.variants?.map((v: any) => v.size).filter(Boolean) || [])) as string[];
        const initialColors = vColors.length > 0 ? vColors : ['Standard Production'];
        setSelectedSize(vSizes[0] || 'M');

        // Initialize default quantity for first color
        setColorQuantities({
          [initialColors[0]]: 25,
        });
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

  const productColour = (product as any).colour || (product as any).color;
  const rawColors = Array.from(new Set(
    (product.variants || []).map((v) => v.color_name).filter(Boolean).concat(
      productColour ? String(productColour).split(/[,/]/).map((s: string) => s.trim()) : []
    )
  ));
  const colors = rawColors.length > 0 ? rawColors : ['Standard Production', 'Black', 'White', 'Custom Export Color'];

  const rawSizes = product.variants?.map((v) => v.size).filter(Boolean) || [];
  const sizes = rawSizes.length > 0 ? Array.from(new Set(rawSizes)) : ['XS', 'S', 'M', 'L', 'XL', 'Free Size'];

  const handleColorQtyChange = (color: string, qty: number) => {
    setColorQuantities((prev) => ({
      ...prev,
      [color]: Math.max(0, isNaN(qty) ? 0 : qty),
    }));
  };

  const totalSelectedForProduct = Object.values(colorQuantities).reduce(
    (acc, curr) => acc + (curr > 0 ? curr : 0),
    0
  );

  const handleAddToRfq = () => {
    const itemsToAdd: any[] = [];
    for (const [col, qty] of Object.entries(colorQuantities)) {
      if (qty > 0) {
        itemsToAdd.push({
          productId: product.id,
          product,
          color: col,
          size: selectedSize || 'M',
          quantity: qty,
          targetPriceNote,
        });
      }
    }

    if (itemsToAdd.length === 0) {
      const firstColor = colors[0] || 'Standard Production';
      itemsToAdd.push({
        productId: product.id,
        product,
        color: firstColor,
        size: selectedSize || 'M',
        quantity: 25,
        targetPriceNote,
      });
      setColorQuantities({ [firstColor]: 25 });
    }

    addItems(itemsToAdd);

    const totalAdded = itemsToAdd.reduce((sum, it) => sum + it.quantity, 0);
    const addedSummary = itemsToAdd.map((i) => `${i.color}: ${i.quantity} pcs`).join(', ');

    setAddedToast(`Added ${totalAdded} pcs (${addedSummary}) of ${product.title} to your wholesale cart.`);
    setTimeout(() => setAddedToast(null), 4000);

    setColorQuantities({});
    openCart();
  };

  const getWhatsAppProductLink = () => {
    const phoneNumber = '+919601193420';
    let text = `*iQueen Lifestyle — Wholesale RFQ*\n`;
    text += `Style: *${product.title}* (SKU: ${product.sku})\n`;
    text += `Category: ${product.category}\n`;
    text += `Fabric: ${product.fabric}\n`;
    text += `Size: ${selectedSize || 'Standard'}\n`;

    const activeColorLines = Object.entries(colorQuantities).filter(([_, q]) => q > 0);
    if (activeColorLines.length > 0) {
      text += `Colours & Quantities:\n`;
      activeColorLines.forEach(([c, q]) => {
        text += `  • ${c}: ${q} pcs\n`;
      });
      text += `Total Style Qty: ${totalSelectedForProduct} pcs\n`;
    } else {
      text += `Requested Quantity: 50 pcs (Sample Batch)\n`;
    }

    if (targetPriceNote) text += `Note: ${targetPriceNote}\n`;
    text += `\nPlease provide FOB/CIF pricing and production schedule for our wholesale order.`;
    return `https://wa.me/${phoneNumber.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(text)}`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-8 sm:space-y-12 pb-28 lg:pb-12">
      {/* Back button */}
      <Link
        href="/catalogue"
        className="inline-flex items-center gap-1.5 text-xs text-charcoal-600 hover:text-gold-700 font-medium transition"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Catalogue
      </Link>

      {/* Main Product Section: Preserves Desktop (lg:grid-cols-12 gap-12) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Left: Image Gallery */}
        <div className="lg:col-span-6 space-y-3 sm:space-y-4">
          <div className="relative h-[380px] sm:h-[500px] lg:h-[620px] bg-charcoal-100 rounded-xl overflow-hidden border border-charcoal-200 shadow-luxury">
            <Image
              src={activeImage}
              alt={product.title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
            <div className="absolute top-3 left-3 sm:top-4 sm:left-4 bg-charcoal-900/80 backdrop-blur-xs text-gold-300 font-mono text-[10px] sm:text-xs font-bold px-2.5 sm:px-3 py-1 rounded">
              SKU: {product.sku}
            </div>
            <div className="absolute top-3 right-3 sm:top-4 sm:right-4 bg-white/90 backdrop-blur-xs text-charcoal-900 text-[10px] sm:text-xs font-semibold px-2.5 sm:px-3 py-1 rounded uppercase tracking-wider">
              {product.category}
            </div>
          </div>

          {/* Thumbnails */}
          {images.length > 1 && (
            <div className="flex items-center gap-2 sm:gap-3 overflow-x-auto pb-2 scrollbar-none">
              {images.map((img, idx) => (
                <button
                  key={img.id || idx}
                  onClick={() => setSelectedImageIndex(idx)}
                  className={`relative w-16 h-20 sm:w-20 sm:h-24 rounded-lg overflow-hidden border-2 transition shrink-0 ${
                    selectedImageIndex === idx
                      ? 'border-gold-500 ring-2 ring-gold-200'
                      : 'border-charcoal-200 opacity-70 hover:opacity-100'
                  }`}
                >
                  <Image
                    src={img.image_url}
                    alt={`Thumbnail ${idx + 1}`}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Garment Overview, Multi-Color Quantities & Add to Cart */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-2 border-b border-charcoal-200 pb-4">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-widest2 text-gold-700 bg-gold-50 border border-gold-200 px-2 py-0.5 rounded">
                Export Grade Western Wear
              </span>
              <span className="text-[10px] font-semibold text-charcoal-500">
                Direct Surat Factory
              </span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-charcoal-900">
              {product.title}
            </h1>
            <p className="text-xs sm:text-sm text-charcoal-600 leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Combined Cart MOQ Notice */}
          <div className="p-3.5 bg-champagne-50 border border-gold-300 rounded-lg space-y-1">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold text-charcoal-900">
                <Globe className="w-4 h-4 text-gold-600" />
                <span>Wholesale MOQ: 100 Pieces Across Entire Cart</span>
              </div>
              <span className="text-[10px] font-semibold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                Mix &amp; Match
              </span>
            </div>
            <p className="text-[11px] text-charcoal-600 leading-relaxed">
              Order any quantity of this product (e.g. 20, 25, or 50 pcs). Combine with other styles, colours, and sizes to reach the 100-piece cart threshold.
            </p>
          </div>

          {/* Configuration Form */}
          <div className="space-y-5 bg-charcoal-50/70 p-4 sm:p-5 rounded-xl border border-charcoal-200">
            {/* Size Selector */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-charcoal-800">
                  Select Size Grade *
                </label>
                <span className="text-[11px] text-gold-700">
                  Standard UK / EU / US Grading
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSelectedSize(s)}
                    className={`px-3.5 py-1.5 text-xs font-semibold rounded-md border transition cursor-pointer min-w-[44px] ${
                      selectedSize === s
                        ? 'bg-charcoal-900 text-white border-charcoal-900 shadow-sm'
                        : 'bg-white text-charcoal-700 border-charcoal-300 hover:border-gold-500'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Multi-Color Selection & Quantity Steppers */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold text-charcoal-800">
                  Select Colours &amp; Quantities *
                </label>
                <span className="text-[10px] text-charcoal-500">
                  Multi-colour selection enabled
                </span>
              </div>

              <div className="space-y-2.5">
                {colors.map((color) => {
                  const currentQty = colorQuantities[color] || 0;
                  const isSelected = currentQty > 0;

                  return (
                    <div
                      key={color}
                      className={`p-3 rounded-lg border transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        isSelected
                          ? 'bg-white border-gold-400 shadow-xs ring-1 ring-gold-200'
                          : 'bg-white/80 border-charcoal-200 opacity-90'
                      }`}
                    >
                      {/* Colour Checkbox & Label */}
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={(e) => {
                            handleColorQtyChange(color, e.target.checked ? (currentQty || 25) : 0);
                          }}
                          className="w-4 h-4 rounded text-gold-600 focus:ring-gold-500 cursor-pointer"
                        />
                        <div>
                          <div className="text-xs font-bold text-charcoal-900">
                            {color}
                          </div>
                          <div className="text-[10px] text-charcoal-500">
                            {isSelected ? `${currentQty} pcs selected` : 'Tap checkbox to add this colour'}
                          </div>
                        </div>
                      </div>

                      {/* Quantity Stepper & Presets */}
                      <div className="flex items-center justify-between sm:justify-end gap-2 w-full sm:w-auto">
                        {/* Quick Presets */}
                        <div className="flex items-center gap-1">
                          {[10, 25, 50].map((preset) => (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => handleColorQtyChange(color, preset)}
                              className={`text-[10px] px-2 py-1 rounded border transition cursor-pointer font-mono ${
                                currentQty === preset
                              ? 'bg-charcoal-900 text-white border-charcoal-900 font-bold'
                              : 'bg-charcoal-50 text-charcoal-600 border-charcoal-200 hover:bg-gold-50'
                              }`}
                            >
                              {preset}
                            </button>
                          ))}
                        </div>

                        {/* Stepper with touch-friendly 44px buttons */}
                        <div className="flex items-center border border-charcoal-300 rounded-md overflow-hidden bg-white shadow-xs">
                          <button
                            type="button"
                            onClick={() => handleColorQtyChange(color, Math.max(0, currentQty - 5))}
                            className="w-9 h-8 flex items-center justify-center text-charcoal-700 hover:bg-charcoal-100 text-sm font-bold cursor-pointer active:bg-charcoal-200"
                            aria-label={`Decrease ${color} quantity`}
                          >
                            -
                          </button>
                          <input
                            type="number"
                            min="0"
                            step="1"
                            value={currentQty}
                            onChange={(e) => {
                              const val = parseInt(e.target.value);
                              handleColorQtyChange(color, isNaN(val) ? 0 : Math.max(0, val));
                            }}
                            className="w-12 text-center text-xs font-bold py-1 focus:outline-none font-mono"
                          />
                          <button
                            type="button"
                            onClick={() => handleColorQtyChange(color, currentQty + 5)}
                            className="w-9 h-8 flex items-center justify-center text-charcoal-700 hover:bg-charcoal-100 text-sm font-bold cursor-pointer active:bg-charcoal-200"
                            aria-label={`Increase ${color} quantity`}
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Target Price Note */}
            <div>
              <label className="text-xs font-semibold text-charcoal-800 block mb-1">
                Target Price / Export Packaging Note (Optional)
              </label>
              <input
                type="text"
                value={targetPriceNote}
                onChange={(e) => setTargetPriceNote(e.target.value)}
                placeholder="e.g. Target FOB $25/pc, hanger packing, custom washcare labels"
                className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded-lg bg-white focus:border-gold-500 focus:outline-none"
              />
            </div>

            {/* Style Quantity Summary & Combined Cart Preview */}
            <div className="p-3 bg-white rounded-lg border border-gold-200 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-xs">
              <div>
                <span className="text-charcoal-500">Selected for this style: </span>
                <strong className="text-charcoal-900 font-bold">
                  {totalSelectedForProduct} pieces
                </strong>
                <span className="text-charcoal-400 text-[10px] block sm:inline sm:ml-2">
                  across {Object.values(colorQuantities).filter((q) => q > 0).length} variant(s)
                </span>
              </div>
              <div className="text-[11px] font-medium">
                <span className="text-charcoal-500">Cart Total after adding: </span>
                <span className={`font-bold font-mono ${
                  totalUnits + totalSelectedForProduct >= 100 ? 'text-emerald-700' : 'text-gold-700'
                }`}>
                  {totalUnits + totalSelectedForProduct} / 100 pcs
                </span>
              </div>
            </div>

            {/* Desktop Actions */}
            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={handleAddToRfq}
                className="flex-1 py-3.5 bg-charcoal-900 hover:bg-gold-600 text-white font-semibold text-xs tracking-wider uppercase rounded-lg transition flex items-center justify-center gap-2 shadow-sm cursor-pointer active:scale-95"
              >
                <ShoppingBag className="w-4 h-4 text-gold-400" />
                <span>
                  {totalSelectedForProduct > 0
                    ? `Add to Wholesale Cart (${totalSelectedForProduct} pcs)`
                    : 'Add 25 pcs to Cart'}
                </span>
              </button>

              <a
                href={getWhatsAppProductLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="py-3.5 px-5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs tracking-wider uppercase rounded-lg transition flex items-center justify-center gap-2 shadow-sm whitespace-nowrap cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" />
                <span>WhatsApp Quote</span>
              </a>
            </div>

            {addedToast && items.some((i) => i.productId === product.id) && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 flex items-center justify-between gap-2 animate-in fade-in">
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{addedToast}</span>
                </div>
                <button
                  type="button"
                  onClick={() => openCart()}
                  className="shrink-0 text-[11px] font-bold text-emerald-900 underline underline-offset-2 hover:text-emerald-700 whitespace-nowrap cursor-pointer"
                >
                  View Cart →
                </button>
              </div>
            )}
          </div>

          {/* Technical Specifications Table */}
          <div className="space-y-3 pt-2">
            <h3 className="font-serif text-lg sm:text-xl font-bold text-charcoal-900 flex items-center gap-2">
              <Ruler className="w-4 h-4 text-gold-600" />
              <span>Technical Garment Specifications</span>
            </h3>

            <div className="border border-charcoal-200 rounded-lg overflow-hidden text-xs">
              <table className="w-full divide-y divide-charcoal-200">
                <tbody className="divide-y divide-charcoal-100">
                  <tr className="bg-charcoal-50/50">
                    <td className="px-3 sm:px-4 py-2.5 font-semibold text-charcoal-700 w-2/5 sm:w-1/3">Fabric &amp; GSM</td>
                    <td className="px-3 sm:px-4 py-2.5 text-charcoal-900">{product.fabric}</td>
                  </tr>
                  <tr>
                    <td className="px-3 sm:px-4 py-2.5 font-semibold text-charcoal-700">Neckline</td>
                    <td className="px-3 sm:px-4 py-2.5 text-charcoal-900">{product.neckline || 'As Illustrated'}</td>
                  </tr>
                  <tr className="bg-charcoal-50/50">
                    <td className="px-3 sm:px-4 py-2.5 font-semibold text-charcoal-700">Sleeve Type &amp; Length</td>
                    <td className="px-3 sm:px-4 py-2.5 text-charcoal-900">
                      {product.sleeve_type} {product.sleeve_length ? `(${product.sleeve_length})` : ''}
                    </td>
                  </tr>
                  <tr>
                    <td className="px-3 sm:px-4 py-2.5 font-semibold text-charcoal-700">Length &amp; Fit</td>
                    <td className="px-3 sm:px-4 py-2.5 text-charcoal-900">
                      {product.garment_length || 'Standard'} &bull; {product.fit_type || 'Regular Fit'}
                    </td>
                  </tr>
                  <tr className="bg-charcoal-50/50">
                    <td className="px-3 sm:px-4 py-2.5 font-semibold text-charcoal-700">Pattern &amp; Weave</td>
                    <td className="px-3 sm:px-4 py-2.5 text-charcoal-900">{product.pattern || 'Solid'}</td>
                  </tr>

                  {/* Measurements: Locked for unapproved, unlocked for approved */}
                  {!isRestricted ? (
                    <>
                      <tr>
                        <td className="px-3 sm:px-4 py-2.5 font-semibold text-charcoal-700">Bust Measurements</td>
                        <td className="px-3 sm:px-4 py-2.5 text-charcoal-900">
                          {product.bust_measurements || 'Graded export size scale (S to XL)'}
                        </td>
                      </tr>
                      <tr className="bg-charcoal-50/50">
                        <td className="px-3 sm:px-4 py-2.5 font-semibold text-charcoal-700">Waist Measurements</td>
                        <td className="px-3 sm:px-4 py-2.5 text-charcoal-900">
                          {product.waist_measurements || 'Graded export size scale'}
                        </td>
                      </tr>
                      <tr>
                        <td className="px-3 sm:px-4 py-2.5 font-semibold text-charcoal-700">Hip Measurements</td>
                        <td className="px-3 sm:px-4 py-2.5 text-charcoal-900">
                          {product.hip_measurements || 'Graded export size scale'}
                        </td>
                      </tr>
                      <tr className="bg-charcoal-50/50">
                        <td className="px-3 sm:px-4 py-2.5 font-semibold text-charcoal-700">Grading Standard</td>
                        <td className="px-3 sm:px-4 py-2.5 text-charcoal-900">
                          Metric ({product.measurement_unit}) / UK &amp; EU Standard Grade
                        </td>
                      </tr>
                    </>
                  ) : (
                    <>
                      <tr className="bg-amber-50/40">
                        <td className="px-3 sm:px-4 py-2.5 font-semibold text-charcoal-700">Exact Measurements</td>
                        <td className="px-3 sm:px-4 py-2.5 text-charcoal-900">
                          <span className="inline-flex items-center gap-1.5 text-xs text-amber-800 bg-amber-100/60 px-2 py-0.5 rounded font-medium">
                            <Lock className="w-3.5 h-3.5 text-amber-600" />
                            Grading Tables Restricted
                          </span>
                        </td>
                      </tr>
                      <tr className="bg-amber-50/20">
                        <td className="px-3 sm:px-4 py-2.5 font-semibold text-charcoal-700">Grading Access</td>
                        <td className="px-3 sm:px-4 py-2.5 text-charcoal-900">
                          <Link
                            href={`/register?redirect=${encodeURIComponent(`/catalogue/${product.id}`)}&reason=measurements`}
                            className="text-[11px] font-semibold text-gold-700 hover:underline"
                          >
                            Apply as wholesale buyer to unlock &rarr;
                          </Link>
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

      {/* Sticky Mobile Bottom Quick-Add Bar (< 1024px) */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-charcoal-200 p-3 shadow-2xl animate-in slide-in-from-bottom duration-200">
        <div className="flex items-center justify-between gap-3 max-w-lg mx-auto">
          <div>
            <div className="text-[11px] font-bold text-charcoal-900">
              {totalSelectedForProduct > 0 ? `${totalSelectedForProduct} pcs selected` : 'Select quantity'}
            </div>
            <div className="text-[10px] text-charcoal-500 font-mono">
              Cart: {totalUnits} / 100 pcs
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleAddToRfq}
              className="py-2.5 px-4 bg-charcoal-900 hover:bg-gold-600 text-white font-bold text-xs uppercase tracking-wider rounded-lg transition flex items-center gap-1.5 shadow-md active:scale-95"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-gold-400" />
              <span>Add to Cart</span>
            </button>

            <button
              type="button"
              onClick={() => openCart()}
              className="p-2.5 bg-champagne-100 hover:bg-champagne-200 text-charcoal-800 rounded-lg border border-gold-300"
              aria-label="View Cart"
            >
              <ArrowRight className="w-4 h-4 text-gold-700" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
