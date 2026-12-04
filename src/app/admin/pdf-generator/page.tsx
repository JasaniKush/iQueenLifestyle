'use client';

import React, { useState, useEffect } from 'react';
import { AdminNav } from '@/components/layout/AdminNav';
import { Product, Collection } from '@/types/database';
import {
  FileDown,
  Sparkles,
  Layers,
  CheckCircle,
  ShoppingBag,
  Loader2,
  Printer,
} from 'lucide-react';
import Image from 'next/image';

export default function AdminPdfGeneratorPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [catalogueTitle, setCatalogueTitle] = useState('Autumn/Winter Haute Westernwear Line');
  const [catalogueSubtitle, setCatalogueSubtitle] = useState('Confidential International Export Lookbook');
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [prodRes, colRes] = await Promise.all([
        fetch('/api/products?status=published', { headers: { 'x-user-email': 'admin@iqueenlifestyle.com' } }),
        fetch('/api/collections'),
      ]);

      if (prodRes.ok) {
        const prodData = await prodRes.json();
        setProducts(prodData.products || []);
        // Select all by default for fast lookbook generation
        setSelectedProductIds(prodData.products?.map((p: Product) => p.id) || []);
      }
      if (colRes.ok) {
        const colData = await colRes.json();
        setCollections(colData.collections || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedProductIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedProductIds.length === products.length) {
      setSelectedProductIds([]);
    } else {
      setSelectedProductIds(products.map((p) => p.id));
    }
  };

  const handleGeneratePdf = async () => {
    if (selectedProductIds.length === 0) {
      alert('Please select at least one garment style for the PDF catalogue.');
      return;
    }

    try {
      setGenerating(true);
      const res = await fetch('/api/pdf/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productIds: selectedProductIds,
          title: catalogueTitle,
          subtitle: catalogueSubtitle,
        }),
      });

      if (res.ok) {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `iQueen_Lifestyle_Lookbook_${Date.now()}.pdf`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to generate PDF');
      }
    } catch (err: any) {
      alert(err.message);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-6 pb-20">
      <AdminNav />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 pt-4">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest3 text-gold-700">
            Publishing Suite
          </span>
          <h1 className="font-serif text-3xl font-bold text-charcoal-900 flex items-center gap-2">
            <FileDown className="w-7 h-7 text-gold-600" />
            Branded PDF Catalogue & Lookbook Generator
          </h1>
          <p className="text-xs sm:text-sm text-charcoal-600 max-w-2xl mt-1">
            Generate high-resolution printable PDF lookbooks complete with iQueen Lifestyle branding, formal company credentials, garment specifications, fabrics, and international export ordering instructions.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Settings Panel */}
          <div className="lg:col-span-5 bg-white p-6 rounded-xl border border-charcoal-200 shadow-luxury space-y-5">
            <h3 className="font-serif text-lg font-bold text-charcoal-900 border-b border-charcoal-100 pb-3">
              Catalogue Configuration
            </h3>

            <div>
              <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                Catalogue Cover Title *
              </label>
              <input
                type="text"
                required
                value={catalogueTitle}
                onChange={(e) => setCatalogueTitle(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 font-serif font-bold text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                Subtitle / Confidentiality Notice
              </label>
              <input
                type="text"
                value={catalogueSubtitle}
                onChange={(e) => setCatalogueSubtitle(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500"
              />
            </div>

            <div className="p-4 rounded-lg bg-champagne-50/50 border border-gold-200 space-y-2 text-xs text-charcoal-700">
              <div className="font-bold text-charcoal-900">
                Generated PDF Features:
              </div>
              <ul className="list-disc pl-4 space-y-1 text-[11px] text-charcoal-600">
                <li>Formal iQueen Lifestyle gold crest border cover sheet</li>
                <li>Full technical specification table per garment</li>
                <li>Fabric compositions, necklines, sleeves & sizing scales</li>
                <li>Standard export MOQ and packaging disclosures</li>
                <li>Export desk contact email, WhatsApp, and JNPT port details</li>
              </ul>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={handleGeneratePdf}
                disabled={generating || selectedProductIds.length === 0}
                className="w-full py-3.5 bg-charcoal-900 hover:bg-gold-600 disabled:bg-charcoal-300 text-white font-bold text-xs uppercase tracking-widest rounded transition flex items-center justify-center gap-2 shadow-md"
              >
                {generating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-gold-400" />
                    <span>Rendering Branded Vector PDF...</span>
                  </>
                ) : (
                  <>
                    <Printer className="w-4 h-4 text-gold-400" />
                    <span>Generate & Download PDF ({selectedProductIds.length} Styles)</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right Product Selection Grid */}
          <div className="lg:col-span-7 bg-white p-6 rounded-xl border border-charcoal-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-charcoal-100 pb-3">
              <div>
                <h3 className="font-serif text-lg font-bold text-charcoal-900">
                  Select Included Garments
                </h3>
                <p className="text-xs text-charcoal-500">
                  {selectedProductIds.length} of {products.length} styles selected for export lookbook
                </p>
              </div>

              <button
                type="button"
                onClick={handleSelectAll}
                className="text-xs font-semibold text-gold-700 hover:underline"
              >
                {selectedProductIds.length === products.length ? 'Deselect All' : 'Select All'}
              </button>
            </div>

            {loading ? (
              <div className="py-12 text-center text-xs text-charcoal-500">
                Loading products...
              </div>
            ) : (
              <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
                {products.map((p) => {
                  const isChecked = selectedProductIds.includes(p.id);
                  return (
                    <div
                      key={p.id}
                      onClick={() => toggleSelect(p.id)}
                      className={`p-3 rounded-lg border transition cursor-pointer flex items-center justify-between gap-3 ${
                        isChecked
                          ? 'border-gold-500 bg-gold-50/40 ring-1 ring-gold-500'
                          : 'border-charcoal-200 hover:bg-champagne-50/20'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {}} // handled by parent div
                          className="rounded border-charcoal-300 text-gold-600 focus:ring-gold-500"
                        />
                        <div className="w-10 h-14 relative bg-charcoal-100 rounded overflow-hidden flex-shrink-0">
                          {p.images?.[0]?.image_url && (
                            <Image
                              src={p.images[0].image_url}
                              alt={p.title}
                              fill
                              className="object-cover"
                            />
                          )}
                        </div>
                        <div>
                          <h4 className="font-bold text-xs text-charcoal-900 truncate max-w-sm">
                            {p.title}
                          </h4>
                          <div className="font-mono text-gold-700 text-[11px]">
                            {p.sku} • {p.category}
                          </div>
                          <div className="text-[10px] text-charcoal-500">
                            {p.fabric}
                          </div>
                        </div>
                      </div>

                      <span className="text-[10px] text-charcoal-500 font-semibold uppercase">
                        MOQ: {p.variants?.[0]?.moq || 50} pcs
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
