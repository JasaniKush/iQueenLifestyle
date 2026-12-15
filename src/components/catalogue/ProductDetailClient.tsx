'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { useRfq } from '@/lib/rfq-context';
import { Product } from '@/types/database';
import { formatWholesalePrice } from '@/lib/price-utils';
import { buildProductAltText } from '@/lib/seo';
import { trackWholesaleEvent } from '@/lib/analytics';
import {
  ArrowLeft,
  ArrowRight,
  ShoppingBag,
  MessageSquare,
  Layers,
  Ruler,
  Check,
  Palette,
} from 'lucide-react';

const QUICK_QUANTITY_PRESETS = [50, 100, 150, 200] as const;

interface ProductDetailClientProps {
  initialProduct: Product | null;
}

export function ProductDetailClient({ initialProduct }: ProductDetailClientProps) {
  const params = useParams();
  const id = (params?.id as string) || initialProduct?.id || '';
  const { isAdmin, isApprovedBuyer } = useAuth();
  const { items, addItem, openCart, totalUnits } = useRfq();

  const [product, setProduct] = useState<Product | null>(initialProduct);
  const [loading, setLoading] = useState(!initialProduct);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  // Simplified wholesale quantity selection state
  const [quantity, setQuantity] = useState<number>(50);
  const [quantityInput, setQuantityInput] = useState<string>('50');
  const [addedToast, setAddedToast] = useState<string | null>(null);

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
  }, [id, isApprovedBuyer, isAdmin]);

  const fetchProduct = async () => {
    try {
      if (!product) {
        setLoading(true);
      }
      const res = await fetch(`/api/products/${id}`);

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

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-12 h-12 border-4 border-gold-500 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs text-charcoal-500">Loading garment specifications...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <Layers className="w-12 h-12 text-charcoal-400 mx-auto" />
        <h1 className="font-serif text-2xl font-bold text-charcoal-800">
          Garment Not Found
        </h1>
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
  const activeImage =
    images[selectedImageIndex]?.image_url ||
    'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=1000';

  const productColour = (product as any).colour || (product as any).color;
  const availableColors = Array.from(
    new Set(
      (product.variants || [])
        .map((v) => v.color_name)
        .filter(Boolean)
        .concat(
          productColour
            ? String(productColour)
                .split(/[,/]/)
                .map((s: string) => s.trim())
                .filter(Boolean)
            : []
        )
    )
  );

  const availableSizes = Array.from(
    new Set((product.variants || []).map((v) => v.size).filter(Boolean))
  );

  const updateQuantity = (nextQty: number) => {
    const safeQty = Math.max(0, Math.floor(Number.isFinite(nextQty) ? nextQty : 0));
    setQuantity(safeQty);
    setQuantityInput(String(safeQty));
  };

  const handleQuantityInputChange = (raw: string) => {
    if (raw.trim() === '') {
      setQuantityInput('');
      setQuantity(0);
      return;
    }

    const numeric = Number(raw);
    if (!Number.isFinite(numeric) || numeric <= 0) {
      setQuantity(0);
      setQuantityInput('0');
      return;
    }

    const whole = Math.floor(numeric);
    setQuantity(whole);
    setQuantityInput(String(whole));
  };

  const handleAddToRfq = () => {
    if (quantity <= 0) return;

    addItem({
      productId: product.id,
      product,
      color: 'Standard Assortment',
      size: 'Assorted',
      quantity,
    });

    trackWholesaleEvent('add_to_wholesale_cart', {
      product_id: product.id,
      sku: product.sku,
      quantity,
    });

    setAddedToast(
      `Added ${quantity} ${quantity === 1 ? 'pc' : 'pcs'} of ${product.title} to your wholesale cart.`
    );
    setTimeout(() => setAddedToast(null), 4000);
    openCart();
  };

  const formattedWholesalePrice = product.show_price
    ? formatWholesalePrice(product.wholesale_price, product.price_currency)
    : null;

  const getWhatsAppProductLink = () => {
    const phoneNumber = '+919601193420';
    const requestedQty = quantity > 0 ? quantity : 100;
    const lines: string[] = [
      'iQueen Lifestyle – Wholesale RFQ',
      '',
      `Style: ${product.title}`,
      `SKU: ${product.sku}`,
      `Category: ${product.category}`,
    ];

    if (product.fabric) {
      lines.push(`Fabric: ${product.fabric}`);
    }
    if (formattedWholesalePrice) {
      lines.push(`Wholesale Price: ${formattedWholesalePrice}`);
    }

    lines.push('', `Requested Quantity: ${requestedQty} pieces`);

    if (typeof window !== 'undefined' && window.location?.href) {
      lines.push(`Product URL: ${window.location.href}`);
    } else {
      lines.push(`Product URL: https://iqueenlifestyle.com/catalogue/${product.id}`);
    }

    lines.push(
      '',
      'Please provide FOB/CIF pricing and production schedule for our wholesale order.',
      '',
      'I would also like to discuss possible customisations, including size distribution, colour distribution, target pricing and export packaging.',
      '',
      'Thank you.'
    );

    return `https://wa.me/${phoneNumber.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
      lines.join('\n')
    )}`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-8 sm:space-y-12 pb-28 lg:pb-12">
      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-charcoal-500">
        <Link href="/" className="hover:text-gold-700 transition">
          Home
        </Link>
        <span>/</span>
        <Link href="/catalogue" className="hover:text-gold-700 transition">
          Wholesale Catalogue
        </Link>
        <span>/</span>
        <Link
          href={`/catalogue?category=${encodeURIComponent(product.category)}`}
          className="hover:text-gold-700 transition"
        >
          {product.category}
        </Link>
        <span>/</span>
        <span className="text-charcoal-800 font-medium truncate max-w-[220px] sm:max-w-none">
          {product.title}
        </span>
      </nav>

      {/* Main Product Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Left: Image Gallery */}
        <div className="lg:col-span-6 space-y-3 sm:space-y-4">
          <div className="relative w-full h-[420px] sm:h-[520px] lg:h-[640px] bg-champagne-50/40 rounded-xl overflow-hidden border border-charcoal-200 shadow-luxury">
            <Image
              src={activeImage}
              alt={buildProductAltText(product)}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-contain p-1 sm:p-2"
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
                    alt={`${product.title} — View ${idx + 1}`}
                    fill
                    sizes="80px"
                    className="object-contain bg-white p-0.5"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Garment Overview, Read-Only Variant Info, Quantity Selection & Actions */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-2 border-b border-charcoal-200 pb-4">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-widest2 text-gold-700 bg-gold-50 border border-gold-200 px-2 py-0.5 rounded">
                Export Grade Western Wear
              </span>
              <span className="text-[10px] font-semibold text-charcoal-500">
                Direct From Factory
              </span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-charcoal-900">
              {product.title}
            </h1>
            {formattedWholesalePrice && (
              <div className="inline-flex items-baseline gap-2 px-3 py-1.5 rounded-lg bg-champagne-50 border border-gold-300">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-charcoal-600">
                  Wholesale Price:
                </span>
                <span className="text-base sm:text-lg font-bold font-mono text-charcoal-900">
                  {formattedWholesalePrice}
                </span>
              </div>
            )}
            <p className="text-xs sm:text-sm text-charcoal-600 leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Read-Only Product Size & Colour Information */}
          <div className="p-4 bg-white border border-charcoal-200 rounded-xl space-y-3 shadow-2xs">
            <div className="flex items-center justify-between gap-2 border-b border-charcoal-100 pb-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-charcoal-900">
                <Palette className="w-4 h-4 text-gold-600" />
                <span>Product Availability &amp; Specifications</span>
              </div>
              <span className="text-[10px] font-medium text-charcoal-500">
                Read-only details
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <div className="text-[11px] font-semibold text-charcoal-600 mb-1.5">
                  Available Sizes
                </div>
                {availableSizes.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {availableSizes.map((sz) => (
                      <span
                        key={sz}
                        className="inline-flex items-center px-2.5 py-1 rounded-md bg-charcoal-50 border border-charcoal-200 text-[11px] font-semibold text-charcoal-800"
                      >
                        {sz}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="text-[11px] text-charcoal-600">
                    Standard Export Assortment (Customisable via WhatsApp)
                  </span>
                )}
              </div>

              <div>
                <div className="text-[11px] font-semibold text-charcoal-600 mb-1.5">
                  Available Colours
                </div>
                {availableColors.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {availableColors.map((col) => (
                      <span
                        key={col}
                        className="inline-flex items-center px-2.5 py-1 rounded-md bg-champagne-50 border border-gold-200 text-[11px] font-semibold text-charcoal-800"
                      >
                        {col}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="text-[11px] text-charcoal-600">
                    Standard Colourway (Customisable via WhatsApp)
                  </span>
                )}
              </div>
            </div>

            <p className="text-[11px] text-charcoal-500 leading-relaxed pt-1">
              Need custom size ratios or specific colour assortments? Use the{' '}
              <span className="font-semibold text-charcoal-700">WhatsApp Quote</span> button below to discuss your production breakdown directly with our team.
            </p>
          </div>

          {/* Dedicated Quantity Selection Section */}
          <div className="space-y-5 bg-charcoal-50/80 p-4 sm:p-5 rounded-xl border border-charcoal-200 shadow-xs">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="wholesale-quantity-input"
                  className="text-sm font-bold text-charcoal-900"
                >
                  Select Order Quantity *
                </label>
                <span className="text-[11px] font-medium text-gold-700 bg-gold-50 border border-gold-200 px-2 py-0.5 rounded">
                  Total pieces for this style
                </span>
              </div>

              {/* Quick Quantity Presets */}
              <div>
                <div className="text-[11px] font-medium text-charcoal-600 mb-2">
                  Quick Quantity Options
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {QUICK_QUANTITY_PRESETS.map((preset) => {
                    const isActive = quantity === preset;
                    return (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => updateQuantity(preset)}
                        aria-pressed={isActive}
                        className={`py-2.5 px-3 rounded-lg border text-xs font-bold font-mono transition cursor-pointer ${
                          isActive
                            ? 'bg-charcoal-900 text-white border-charcoal-900 shadow-sm ring-2 ring-gold-400/70'
                            : 'bg-white text-charcoal-800 border-charcoal-300 hover:border-gold-500 hover:bg-champagne-50'
                        }`}
                      >
                        {preset} pcs
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Quantity Input with - / + Controls */}
              <div>
                <div className="text-[11px] font-medium text-charcoal-600 mb-2">
                  Custom Quantity (whole pieces)
                </div>
                <div className="flex items-center gap-3">
                  <div className="inline-flex items-center border border-charcoal-300 rounded-lg overflow-hidden bg-white shadow-2xs">
                    <button
                      type="button"
                      onClick={() => updateQuantity(Math.max(0, quantity - 1))}
                      disabled={quantity <= 0}
                      className="w-11 h-11 flex items-center justify-center text-charcoal-800 hover:bg-charcoal-100 disabled:opacity-40 disabled:cursor-not-allowed text-base font-bold cursor-pointer active:bg-charcoal-200 transition"
                      aria-label="Decrease quantity by 1"
                    >
                      -
                    </button>
                    <input
                      id="wholesale-quantity-input"
                      type="number"
                      min={0}
                      step={1}
                      inputMode="numeric"
                      value={quantityInput}
                      onChange={(e) => handleQuantityInputChange(e.target.value)}
                      onBlur={() => setQuantityInput(String(quantity))}
                      aria-label="Order quantity in pieces"
                      className="w-24 sm:w-28 h-11 text-center text-sm font-bold text-charcoal-900 border-x border-charcoal-200 focus:outline-none focus:bg-champagne-50/40 font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => updateQuantity(quantity + 1)}
                      className="w-11 h-11 flex items-center justify-center text-charcoal-800 hover:bg-charcoal-100 text-base font-bold cursor-pointer active:bg-charcoal-200 transition"
                      aria-label="Increase quantity by 1"
                    >
                      +
                    </button>
                  </div>

                  <div className="text-xs text-charcoal-600">
                    <span className="font-semibold text-charcoal-900 font-mono">
                      {quantity}
                    </span>{' '}
                    {quantity === 1 ? 'piece' : 'pieces'} selected
                  </div>
                </div>
                {quantity <= 0 && (
                  <p className="text-[11px] text-amber-700 mt-1.5 font-medium">
                    Enter at least 1 piece or pick a quick preset to add this style to your wholesale cart.
                  </p>
                )}
              </div>
            </div>

            {/* Style Quantity Summary */}
            <div className="p-3 bg-white rounded-lg border border-gold-200 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-xs">
              <div>
                <span className="text-charcoal-500">Selected for this style: </span>
                <strong className="text-charcoal-900 font-bold font-mono">
                  {quantity} {quantity === 1 ? 'piece' : 'pieces'}
                </strong>
              </div>
              <div className="text-[11px] font-medium text-charcoal-600">
                Current Wholesale Cart:{' '}
                <span className="font-bold font-mono text-charcoal-900">
                  {totalUnits} {totalUnits === 1 ? 'pc' : 'pcs'}
                </span>
              </div>
            </div>

            {/* Desktop Actions */}
            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={handleAddToRfq}
                disabled={quantity <= 0}
                className="flex-1 py-3.5 bg-charcoal-900 hover:bg-gold-600 disabled:bg-charcoal-300 disabled:cursor-not-allowed text-white font-semibold text-xs tracking-wider uppercase rounded-lg transition flex items-center justify-center gap-2 shadow-sm cursor-pointer active:scale-95"
              >
                <ShoppingBag className="w-4 h-4 text-gold-400" />
                <span>
                  {quantity > 0
                    ? `Add to Wholesale Cart (${quantity} ${quantity === 1 ? 'pc' : 'pcs'})`
                    : 'Select Quantity to Add'}
                </span>
              </button>

              <a
                href={getWhatsAppProductLink()}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackWholesaleEvent('whatsapp_quote_click', {
                    product_id: product.id,
                    sku: product.sku,
                    quantity,
                  })
                }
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
            <h2 className="font-serif text-lg sm:text-xl font-bold text-charcoal-900 flex items-center gap-2">
              <Ruler className="w-4 h-4 text-gold-600" />
              <span>Technical Garment Specifications</span>
            </h2>

            <div className="border border-charcoal-200 rounded-lg overflow-hidden text-xs">
              <table className="w-full divide-y divide-charcoal-200">
                <tbody className="divide-y divide-charcoal-100">
                  <tr className="bg-charcoal-50/50">
                    <td className="px-3 sm:px-4 py-2.5 font-semibold text-charcoal-700 w-2/5 sm:w-1/3">Fabric</td>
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
                    <td className="px-3 sm:px-4 py-2.5 font-semibold text-charcoal-700">Fit Type</td>
                    <td className="px-3 sm:px-4 py-2.5 text-charcoal-900">
                      {product.fit_type || 'Regular Fit'}
                    </td>
                  </tr>
                  <tr className="bg-charcoal-50/50">
                    <td className="px-3 sm:px-4 py-2.5 font-semibold text-charcoal-700">Pattern &amp; Weave</td>
                    <td className="px-3 sm:px-4 py-2.5 text-charcoal-900">{product.pattern || 'Solid'}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Mobile Bottom Quick-Add Bar */}
      <div className="lg:hidden fixed bottom-[calc(58px+env(safe-area-inset-bottom))] inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-charcoal-200 p-3 shadow-lg animate-in slide-in-from-bottom duration-200">
        <div className="flex items-center justify-between gap-3 max-w-lg mx-auto">
          <div>
            <div className="text-[11px] font-bold text-charcoal-900">
              {quantity > 0 ? `${quantity} ${quantity === 1 ? 'pc' : 'pcs'} selected` : 'Select quantity'}
            </div>
            <div className="text-[10px] text-charcoal-500 font-mono">
              Cart: {totalUnits} pcs
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleAddToRfq}
              disabled={quantity <= 0}
              className="py-2.5 px-4 bg-charcoal-900 hover:bg-gold-600 disabled:bg-charcoal-300 disabled:cursor-not-allowed text-white font-bold text-xs uppercase tracking-wider rounded-lg transition flex items-center gap-1.5 shadow-md active:scale-95"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-gold-400" />
              <span>{quantity > 0 ? `Add (${quantity} pcs)` : 'Add to Cart'}</span>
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
