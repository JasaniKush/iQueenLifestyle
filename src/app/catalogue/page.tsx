'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { Product } from '@/types/database';
import {
  Search,
  Filter,
  Lock,
  Sparkles,
  ArrowRight,
  ShieldAlert,
  SlidersHorizontal,
  Layers,
} from 'lucide-react';

export default function CataloguePage() {
  const { user, isAdmin, isApprovedBuyer } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = [
    'all',
    'Dresses',
    'Co-ord Sets',
    'Tops & Blouses',
    'Jumpsuits',
    'Outerwear',
  ];

  useEffect(() => {
    fetchProducts();
  }, [selectedCategory, searchQuery, isApprovedBuyer, isAdmin]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (selectedCategory !== 'all') params.set('category', selectedCategory);
      if (searchQuery) params.set('search', searchQuery);

      // If user is neither admin nor approved buyer, request public preview
      if (!isAdmin && !isApprovedBuyer) {
        params.set('public_preview', 'true');
      }

      const res = await fetch(`/api/products?${params.toString()}`, {
        headers: user?.email ? { 'x-user-email': user.email } : {},
      });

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

  const isAccessLocked = !isAdmin && !isApprovedBuyer;

  return (
    <div className="space-y-10 pb-20">
      {/* Header Banner */}
      <section className="bg-charcoal-950 text-white py-14 border-b border-charcoal-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-bold tracking-widest3 uppercase text-gold-400">
                International Wholesale Portal
              </span>
              <h1 className="font-serif text-3xl sm:text-5xl font-bold mt-1">
                Women&apos;s Western Wear Catalogue
              </h1>
              <p className="text-xs sm:text-sm text-charcoal-300 max-w-xl font-light mt-1">
                Export-ready silhouettes manufactured for international retail distribution. Quotation-based bulk orders with custom branding.
              </p>
            </div>

            {isAccessLocked && (
              <div className="p-4 bg-charcoal-900 rounded-lg border border-gold-500/30 flex items-center gap-3">
                <Lock className="w-5 h-5 text-gold-400 flex-shrink-0" />
                <div className="text-xs">
                  <div className="font-bold text-white">Public Preview Mode</div>
                  <div className="text-charcoal-400 text-[11px]">
                    Register or sign in as an approved buyer to unlock full tech-packs.
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Access Warning Card if locked */}
        {isAccessLocked && (
          <div className="p-6 rounded-xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-amber-700 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-bold text-amber-900">
                  Wholesale Buyer Verification Required for Complete Specifications
                </h3>
                <p className="text-xs text-amber-800 mt-0.5">
                  You are currently viewing public teaser styles. Approved wholesale buyers receive access to full measurement charts, fabric compositions, high-resolution galleries, and RFQ quote submission.
                </p>
              </div>
            </div>
            <div className="flex gap-2 flex-shrink-0">
              <Link
                href="/register"
                className="px-4 py-2 bg-charcoal-900 text-white rounded text-xs font-semibold hover:bg-gold-600 transition"
              >
                Apply as Buyer
              </Link>
              <Link
                href="/login"
                className="px-4 py-2 bg-white text-charcoal-900 border border-charcoal-300 rounded text-xs font-semibold hover:bg-charcoal-100 transition"
              >
                Log In
              </Link>
            </div>
          </div>
        )}

        {/* Filter & Search Bar */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 p-4 rounded-lg bg-champagne-50/40 border border-charcoal-200">
          {/* Categories */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 md:pb-0">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`text-xs px-3.5 py-1.5 rounded-full font-medium transition whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-charcoal-900 text-white shadow-xs'
                    : 'bg-white text-charcoal-700 hover:bg-champagne-100 border border-charcoal-200'
                }`}
              >
                {cat === 'all' ? 'All Western Styles' : cat}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative min-w-[260px]">
            <Search className="w-4 h-4 text-charcoal-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by SKU, fabric, title..."
              className="w-full pl-9 pr-4 py-1.5 text-xs border border-charcoal-300 rounded-full bg-white focus:outline-none focus:border-gold-500"
            />
          </div>
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 py-12">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="h-96 rounded-lg bg-charcoal-100 animate-pulse border border-charcoal-200"
              />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20 space-y-3">
            <Layers className="w-10 h-10 text-charcoal-400 mx-auto" />
            <h3 className="font-serif text-xl font-bold text-charcoal-800">
              No garments found
            </h3>
            <p className="text-xs text-charcoal-500">
              Try adjusting your search criteria or category filter.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {products.map((prod) => (
              <div
                key={prod.id}
                className="group bg-white rounded-lg border border-charcoal-200 overflow-hidden hover:border-gold-400 hover:shadow-luxury transition duration-300 flex flex-col"
              >
                <div className="relative h-96 bg-charcoal-100 overflow-hidden">
                  {prod.images?.[0]?.image_url ? (
                    <Image
                      src={prod.images[0].image_url}
                      alt={prod.title}
                      fill
                      className="object-cover group-hover:scale-105 transition duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-charcoal-400">
                      No Image Available
                    </div>
                  )}

                  <div className="absolute top-3 left-3 bg-charcoal-900/80 backdrop-blur-xs text-gold-300 font-mono text-[10px] font-bold px-2 py-0.5 rounded">
                    {prod.sku}
                  </div>

                  <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-xs text-charcoal-800 text-[10px] font-semibold px-2 py-0.5 rounded uppercase tracking-wider">
                    {prod.category}
                  </div>

                  {isAccessLocked && (
                    <div className="absolute inset-0 bg-charcoal-950/20 backdrop-blur-[1px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                      <span className="bg-charcoal-900 text-gold-300 text-xs px-3 py-1.5 rounded-full font-medium flex items-center gap-1 shadow-lg">
                        <Lock className="w-3 h-3" /> Login to view specs
                      </span>
                    </div>
                  )}
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-1.5">
                    <h3 className="font-serif text-lg font-bold text-charcoal-900 group-hover:text-gold-700 transition">
                      {prod.title}
                    </h3>
                    <p className="text-xs text-charcoal-500 line-clamp-2">
                      {prod.description}
                    </p>
                    <div className="text-[11px] text-charcoal-600 pt-1">
                      <strong className="text-charcoal-800">Fabric:</strong> {prod.fabric}
                    </div>

                    {/* Colors & Sizes if available */}
                    {prod.variants && prod.variants.length > 0 && (
                      <div className="pt-2 flex flex-wrap items-center gap-1.5">
                        {Array.from(new Set(prod.variants.map((v) => v.color_name))).map(
                          (col) => (
                            <span
                              key={col}
                              className="text-[10px] px-2 py-0.5 rounded bg-champagne-50 border border-charcoal-200 text-charcoal-700 font-medium"
                            >
                              {col}
                            </span>
                          )
                        )}
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-charcoal-100 flex items-center justify-between">
                    <div className="text-[11px] text-gold-800 font-medium">
                      MOQ: {prod.variants?.[0]?.moq || 50} pcs/color
                    </div>
                    <Link
                      href={`/catalogue/${prod.id}`}
                      className="text-xs font-semibold px-3.5 py-1.5 bg-charcoal-900 text-white group-hover:bg-gold-600 rounded transition flex items-center gap-1"
                    >
                      <span>{isAccessLocked ? 'Preview' : 'Specs & Quote'}</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
