'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { useRfq } from '@/lib/rfq-context';
import { Product } from '@/types/database';
import { formatWholesalePrice } from '@/lib/price-utils';
import { buildProductAltText } from '@/lib/seo';
import {
  Search,
  Sparkles,
  ArrowRight,
  Layers,
  ShoppingBag,
  Plus,
  Check,
  X,
  SlidersHorizontal,
} from 'lucide-react';

interface CatalogueClientProps {
  initialProducts: Product[];
  initialCategories?: string[];
}

export function CatalogueClient({
  initialProducts,
  initialCategories = [],
}: CatalogueClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isAdmin, isApprovedBuyer } = useAuth();
  const { totalUnits, items, openCart, addItem, moqStatus } = useRfq();
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>(
    searchParams.get('category') || 'all'
  );
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [dynamicCategories, setDynamicCategories] = useState<string[]>(initialCategories);

  useEffect(() => {
    fetch('/api/categories?active=true&includeCounts=false', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.categories)) {
          setDynamicCategories(data.categories.map((c: { name: string }) => c.name));
        }
      })
      .catch(() => {});
  }, []);

  const categories = ['all', ...dynamicCategories];

  useEffect(() => {
    fetchProducts();
  }, [selectedCategory, searchQuery, isApprovedBuyer, isAdmin]);

  const fetchProducts = async () => {
    try {
      const params = new URLSearchParams();
      if (selectedCategory !== 'all') params.set('category', selectedCategory);
      if (searchQuery) params.set('search', searchQuery);

      const res = await fetch(`/api/products?${params.toString()}`);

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

  const handleOpenProduct = (prodId: string) => {
    router.push(`/catalogue/${prodId}`);
  };

  const handleQuickAdd = (e: React.MouseEvent, prod: Product) => {
    e.stopPropagation();
    e.preventDefault();

    const color = 'Standard Assortment';
    const size = 'Assorted';
    const quantity = 1;

    addItem({
      productId: prod.id,
      product: prod,
      color,
      size,
      quantity,
    });

    setAddedIds((prev) => ({ ...prev, [prod.id]: true }));
    setTimeout(() => {
      setAddedIds((prev) => ({ ...prev, [prod.id]: false }));
    }, 2000);

    openCart();
  };

  const isAccessLocked = !isAdmin && !isApprovedBuyer;

  return (
    <div className="space-y-6 sm:space-y-10 pb-28 sm:pb-20">
      {/* Header Banner: Desktop & Mobile Responsive */}
      <section className="bg-charcoal-950 text-white py-8 sm:py-14 border-b border-charcoal-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3 sm:space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-bold tracking-widest3 uppercase text-gold-400">
                International Wholesale Portal
              </span>
              <h1 className="font-serif text-2xl sm:text-4xl lg:text-5xl font-bold mt-1">
                Women&apos;s Western Wear Catalogue
              </h1>
              <p className="text-xs sm:text-sm text-charcoal-300 max-w-2xl mt-1.5 sm:mt-2 font-light leading-relaxed">
                Direct export collection. Combined MOQ of 100 pieces across the entire cart. Mix and match styles, colours, and sizes.
              </p>
            </div>

            {/* Wholesale Trade Assurance Badge */}
            <div className="bg-charcoal-900/90 border border-gold-500/30 p-3 sm:p-4 rounded-lg flex items-center gap-3 backdrop-blur-xs self-start md:self-auto">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gold-500/20 text-gold-400 flex items-center justify-center font-serif text-base sm:text-lg font-bold border border-gold-400/40 shrink-0">
                HQ
              </div>
              <div>
                <div className="text-xs font-semibold text-white">Direct Exporter &bull; Surat Hub</div>
                <div className="text-[10px] sm:text-[11px] text-gold-300 font-mono">100 Pcs Combined MOQ</div>
                <div className="text-[10px] text-charcoal-400">Custom Labels &bull; Worldwide Delivery</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Filter & Products Section */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 space-y-6">
        {/* Filter & Search Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 sm:pb-4 border-b border-charcoal-200">
          {/* Categories: Desktop Tabs & Mobile Horizontal Scroll */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none -mx-3 px-3 sm:mx-0 sm:px-0">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`text-[11px] sm:text-xs px-3 sm:px-3.5 py-1.5 rounded-full font-medium transition capitalize whitespace-nowrap cursor-pointer shrink-0 ${
                  selectedCategory === cat
                    ? 'bg-charcoal-900 text-white shadow-xs'
                    : 'bg-charcoal-100 text-charcoal-700 hover:bg-charcoal-200'
                }`}
              >
                {cat === 'all' ? 'All Garments' : cat}
              </button>
            ))}
          </div>

          {/* Search Box & Actions */}
          <div className="flex items-center gap-2 sm:gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:min-w-[240px]">
              <Search className="w-4 h-4 text-charcoal-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search SKU, fabric, title..."
                className="w-full pl-9 pr-4 py-1.5 text-xs border border-charcoal-300 rounded-full bg-white focus:outline-none focus:border-gold-500"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal-400 hover:text-charcoal-700 p-0.5"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Mobile Filter Sheet Trigger */}
            <button
              type="button"
              onClick={() => setMobileFilterOpen(true)}
              className="md:hidden px-3 py-1.5 bg-charcoal-100 text-charcoal-800 text-xs font-semibold rounded-full border border-charcoal-300 flex items-center gap-1 shrink-0"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-gold-600" />
              <span>Filter</span>
            </button>

            {/* Primary View Enquiry Trigger */}
            <button
              type="button"
              onClick={() => openCart()}
              className="px-3.5 sm:px-4 py-1.5 sm:py-2 bg-charcoal-900 hover:bg-gold-600 text-white font-semibold text-xs rounded-full transition flex items-center gap-1.5 shadow-xs whitespace-nowrap cursor-pointer shrink-0 active:scale-95"
            >
              <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gold-400" />
              <span className="hidden min-[380px]:inline">Cart</span>
              <span className="font-mono">{totalUnits > 0 ? `(${totalUnits} pcs)` : ''}</span>
            </button>
          </div>
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="grid grid-cols-2 max-[340px]:grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-6 lg:gap-8 py-8">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="h-64 sm:h-80 lg:h-96 rounded-lg bg-charcoal-100 animate-pulse border border-charcoal-200"
              />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-16 space-y-3">
            <Layers className="w-10 h-10 text-charcoal-400 mx-auto" />
            <h2 className="font-serif text-xl font-bold text-charcoal-800">
              No garments found
            </h2>
            <p className="text-xs text-charcoal-500">
              Try adjusting your search criteria or selecting a different category.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 max-[340px]:grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-6 lg:gap-8">
            {products.map((prod) => {
              const inCartItems = items.filter((it) => it.productId === prod.id);
              const inCartQty = inCartItems.reduce((acc, curr) => acc + curr.quantity, 0);
              const isInCart = inCartQty > 0;
              const justAdded = Boolean(addedIds[prod.id]) && isInCart;

              return (
                <div
                  key={prod.id}
                  onClick={() => handleOpenProduct(prod.id)}
                  className="group bg-white rounded-lg border border-charcoal-200 overflow-hidden hover:border-gold-400 hover:shadow-luxury transition duration-300 flex flex-col cursor-pointer active:bg-champagne-50/20"
                >
                  {/* Garment Image */}
                  <div className="relative aspect-[3/4] w-full bg-champagne-50/40 overflow-hidden">
                    {prod.images?.[0]?.image_url ? (
                      <Image
                        src={prod.images[0].image_url}
                        alt={buildProductAltText(prod)}
                        fill
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-contain p-1 group-hover:scale-105 transition duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-charcoal-400">
                        No Image Available
                      </div>
                    )}

                    <div className="absolute top-2 left-2 sm:top-3 sm:left-3 bg-charcoal-900/80 backdrop-blur-xs text-gold-300 font-mono text-[9px] sm:text-[10px] font-bold px-1.5 sm:px-2 py-0.5 rounded pointer-events-none">
                      {prod.sku}
                    </div>

                    <div className="absolute top-2 right-2 sm:top-3 sm:right-3 bg-white/90 backdrop-blur-xs text-charcoal-800 text-[9px] sm:text-[10px] font-semibold px-1.5 sm:px-2 py-0.5 rounded uppercase tracking-wider pointer-events-none">
                      {prod.category}
                    </div>

                    {isAccessLocked && (
                      <div className="absolute bottom-2 left-2 sm:bottom-3 sm:left-3 bg-charcoal-900/80 backdrop-blur-xs text-gold-300 text-[9px] sm:text-[10px] font-semibold px-1.5 sm:px-2 py-0.5 rounded flex items-center gap-1 pointer-events-none">
                        <Sparkles className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-gold-400" />
                        <span>Public View</span>
                      </div>
                    )}
                  </div>

                  {/* Card Content */}
                  <div className="p-2.5 sm:p-5 flex-1 flex flex-col justify-between space-y-2 sm:space-y-4">
                    <div className="space-y-1">
                      <h2 className="font-serif text-xs sm:text-base lg:text-lg font-bold text-charcoal-900 group-hover:text-gold-700 transition line-clamp-1 sm:line-clamp-2">
                        {prod.title}
                      </h2>
                      <div className="text-[10px] sm:text-[11px] text-charcoal-600 line-clamp-1">
                        <strong className="text-charcoal-800">Fabric:</strong> {prod.fabric}
                      </div>
                      {prod.show_price &&
                        formatWholesalePrice(prod.wholesale_price, prod.price_currency) && (
                          <div className="inline-flex items-center px-2 py-0.5 rounded bg-champagne-50 border border-gold-300 text-[11px] font-bold font-mono text-charcoal-900">
                            {formatWholesalePrice(prod.wholesale_price, prod.price_currency)}
                          </div>
                        )}

                      {/* Variants / Color pills preview */}
                      {prod.variants && prod.variants.length > 0 && (
                        <div className="pt-0.5 hidden min-[400px]:flex flex-wrap items-center gap-1">
                          {Array.from(new Set(prod.variants.map((v) => v.color_name)))
                            .slice(0, 3)
                            .map((col) => (
                              <span
                                key={col}
                                className="text-[9px] px-1.5 py-0.2 rounded bg-champagne-50 border border-charcoal-200 text-charcoal-700 font-medium truncate max-w-[80px]"
                              >
                                {col}
                              </span>
                            ))}
                          {Array.from(new Set(prod.variants.map((v) => v.color_name))).length > 3 && (
                            <span className="text-[9px] text-charcoal-400">
                              +{Array.from(new Set(prod.variants.map((v) => v.color_name))).length - 3}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Bottom Action Bar */}
                    <div className="pt-2 sm:pt-3 border-t border-charcoal-100 flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
                      <div className="text-[9px] sm:text-[10px] text-gold-800 font-medium hidden sm:block">
                        100 pcs combined MOQ
                      </div>

                      <div className="flex items-center gap-1 sm:gap-2 w-full sm:w-auto">
                        <button
                          type="button"
                          onClick={(e) => handleQuickAdd(e, prod)}
                          className={`flex-1 sm:flex-none px-2 sm:px-3 py-1.5 rounded transition text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1 border cursor-pointer active:scale-95 ${
                            justAdded
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : isInCart
                              ? 'bg-emerald-50 border-emerald-400 text-emerald-800 hover:bg-emerald-100'
                              : 'bg-champagne-100 hover:bg-gold-500 border-gold-300 text-charcoal-900 hover:text-white'
                          }`}
                          title="Add 1 pc towards combined cart MOQ"
                        >
                          {justAdded ? (
                            <>
                              <Check className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                              <span>Added</span>
                            </>
                          ) : isInCart ? (
                            <>
                              <Check className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-600" />
                              <span>{inCartQty} pcs</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                              <span>Add</span>
                            </>
                          )}
                        </button>

                        <Link
                          href={`/catalogue/${prod.id}`}
                          onClick={(e) => {
                            e.stopPropagation();
                          }}
                          className="px-2 sm:px-3 py-1.5 bg-charcoal-900 text-white hover:bg-gold-600 rounded transition flex items-center justify-center gap-1 shadow-xs text-[11px] sm:text-xs font-semibold whitespace-nowrap cursor-pointer active:scale-95"
                          title="View product technical specifications and order quantity"
                        >
                          <span className="hidden min-[380px]:inline">Specs</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Mobile Category Drawer Modal */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 md:hidden overflow-hidden">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileFilterOpen(false)}
          />
          <div className="fixed inset-x-0 bottom-0 max-h-[80vh] bg-white rounded-t-2xl p-5 shadow-2xl space-y-4 animate-in slide-in-from-bottom duration-300 overflow-y-auto">
            <div className="flex items-center justify-between border-b border-charcoal-100 pb-3">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-gold-600" />
                <h2 className="font-serif text-lg font-bold text-charcoal-900">
                  Filter by Category
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="p-1.5 text-charcoal-400 hover:text-charcoal-900 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    setSelectedCategory(cat);
                    setMobileFilterOpen(false);
                  }}
                  className={`py-3 px-3 text-xs font-semibold rounded-lg border text-center transition ${
                    selectedCategory === cat
                      ? 'bg-charcoal-900 text-white border-charcoal-900 shadow-sm'
                      : 'bg-charcoal-50 text-charcoal-700 border-charcoal-200 hover:bg-gold-50'
                  }`}
                >
                  {cat === 'all' ? 'All Garments' : cat}
                </button>
              ))}
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('all');
                  setSearchQuery('');
                  setMobileFilterOpen(false);
                }}
                className="w-full py-2.5 text-xs text-charcoal-600 hover:text-charcoal-900 underline font-medium text-center"
              >
                Reset All Filters
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sticky Mobile / Desktop Live Cart MOQ Bar */}
      {items.length > 0 && (
        <div className="fixed bottom-[72px] inset-x-3 sm:inset-x-auto sm:right-6 lg:bottom-6 z-40 animate-in fade-in slide-in-from-bottom-4">
          <button
            type="button"
            onClick={() => openCart()}
            className="w-full sm:w-auto px-4 sm:px-6 py-3 sm:py-3.5 bg-charcoal-900 hover:bg-gold-600 text-white font-bold text-xs uppercase tracking-wider rounded-full shadow-2xl flex items-center justify-between sm:justify-center gap-3 border-2 border-gold-400 transition transform hover:scale-105 cursor-pointer active:scale-95"
          >
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-gold-300 shrink-0" />
              <span>
                Cart: <strong className="font-mono text-gold-300">{totalUnits}</strong> / 100 pcs
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                  moqStatus.isReached
                    ? 'bg-emerald-500 text-charcoal-950'
                    : 'bg-gold-500 text-charcoal-950'
                }`}
              >
                {moqStatus.isReached ? 'MOQ Met!' : `Add ${moqStatus.remaining}`}
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </button>
        </div>
      )}
    </div>
  );
}
