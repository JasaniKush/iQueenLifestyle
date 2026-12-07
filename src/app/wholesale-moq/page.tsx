import React from 'react';
import Link from 'next/link';
import { JsonLd } from '@/components/seo/JsonLd';
import { buildBreadcrumbSchema, buildMetadata } from '@/lib/seo';
import { ArrowLeft, ArrowRight, CheckCircle2, XCircle, ShoppingBag, Layers, Sparkles } from 'lucide-react';

export const metadata = buildMetadata({
  title: 'Wholesale MOQ Policy — 100 Pieces Combined Cart',
  description:
    'Understand iQueen Lifestyle wholesale Minimum Order Quantity (MOQ). Mix and match women’s Western wear styles to reach 100 pieces total with no single-style minimum.',
  path: '/wholesale-moq',
});

export default function WholesaleMoqPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Wholesale MOQ', path: '/wholesale-moq' },
        ])}
      />
      <div className="space-y-10 sm:space-y-16 pb-14 sm:pb-24">
      {/* Header */}
      <section className="bg-charcoal-950 text-white py-10 sm:py-20 border-b border-charcoal-800 text-center space-y-4">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-charcoal-400 hover:text-gold-400 transition mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
          </Link>
          <div className="text-[10px] font-bold tracking-widest3 uppercase text-gold-400">
            Wholesale Policy
          </div>
          <h1 className="font-serif text-4xl sm:text-6xl font-bold">
            Combined Cart MOQ: 100 Pieces
          </h1>
          <p className="max-w-xl mx-auto text-xs sm:text-sm text-charcoal-300 font-light leading-relaxed">
            Designed for modern boutique buyers and dynamic fashion labels. Maximum variety, zero rigid per-style minimums.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Comparison Box */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Old Traditional Rule */}
          <div className="p-8 rounded-xl bg-white border border-charcoal-200 shadow-sm space-y-4 opacity-75">
            <div className="flex items-center gap-2 text-red-600 font-bold text-xs uppercase tracking-wider">
              <XCircle className="w-4 h-4" />
              <span>Outdated Factory Model</span>
            </div>
            <h2 className="font-serif text-xl font-bold text-charcoal-900">
              50 Pieces per Individual Style
            </h2>
            <p className="text-xs text-charcoal-600 leading-relaxed">
              Traditional Indian garment factories force buyers to commit to 50 or 100 units of a single colourway and design, creating inventory risk and limiting boutique variety.
            </p>
            <div className="text-xs text-red-700 bg-red-50 p-3 rounded font-medium">
              ✕ Not supported on iQueen Lifestyle. We eliminated rigid single-style minimums.
            </div>
          </div>

          {/* iQueen Combined Cart Rule */}
          <div className="p-8 rounded-xl bg-champagne-50/70 border-2 border-gold-400 shadow-luxury space-y-4">
            <div className="flex items-center gap-2 text-emerald-700 font-bold text-xs uppercase tracking-wider">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>The iQueen Lifestyle Model</span>
            </div>
            <h2 className="font-serif text-xl font-bold text-charcoal-900">
              100 Pieces Combined Order Total
            </h2>
            <p className="text-xs text-charcoal-700 leading-relaxed">
              Our 100-piece MOQ applies to the <strong>sum total of all items in your cart</strong>. You can combine different silhouettes, dress designs, suiting sets, colourways, and sizes to reach 100 pieces.
            </p>
            <div className="text-xs text-emerald-800 bg-emerald-50 p-3 rounded font-medium border border-emerald-200">
              ✓ Full design freedom: mix cocktail dresses, blazers, and resort co-ords in one order.
            </div>
          </div>
        </div>

        {/* Practical Example */}
        <section className="p-8 rounded-2xl bg-white border border-charcoal-200 shadow-luxury space-y-6">
          <div className="space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-gold-700">
              Real-World Illustration
            </span>
            <h2 className="font-serif text-2xl font-bold text-charcoal-900">
              How a Valid 100-Piece Order Looks
            </h2>
            <p className="text-xs text-charcoal-500">
              A boutique buyer curating a balanced capsule collection across 3 designs:
            </p>
          </div>

          <div className="space-y-3 font-mono text-xs">
            <div className="p-4 rounded-lg bg-charcoal-50 border border-charcoal-200 flex items-center justify-between">
              <div>
                <strong className="text-charcoal-900 block font-sans">Product A — Sartorial Evening Gown</strong>
                <span className="text-charcoal-500 text-[11px]">Black: 20 pcs • Emerald: 15 pcs • Rose Gold: 15 pcs</span>
              </div>
              <span className="font-bold text-charcoal-900 text-sm">50 pcs</span>
            </div>

            <div className="p-4 rounded-lg bg-charcoal-50 border border-charcoal-200 flex items-center justify-between">
              <div>
                <strong className="text-charcoal-900 block font-sans">Product B — Tailored Linen 2-Piece Suit</strong>
                <span className="text-charcoal-500 text-[11px]">Ivory: 20 pcs • Navy Blue: 10 pcs</span>
              </div>
              <span className="font-bold text-charcoal-900 text-sm">30 pcs</span>
            </div>

            <div className="p-4 rounded-lg bg-charcoal-50 border border-charcoal-200 flex items-center justify-between">
              <div>
                <strong className="text-charcoal-900 block font-sans">Product C — Crepe Belted Jumpsuit</strong>
                <span className="text-charcoal-500 text-[11px]">Olive Green: 20 pcs</span>
              </div>
              <span className="font-bold text-charcoal-900 text-sm">20 pcs</span>
            </div>

            <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-300 flex items-center justify-between text-emerald-900">
              <div>
                <strong className="font-sans text-sm font-bold block">Combined Wholesale Total</strong>
                <span className="text-xs text-emerald-700">3 Styles • 6 Distinct Colourways • Meets MOQ Requirement</span>
              </div>
              <span className="font-bold text-lg font-mono text-emerald-800">100 Pieces ✓</span>
            </div>
          </div>
        </section>

        {/* Live Cart Feature */}
        <section className="p-8 rounded-xl bg-charcoal-900 text-white flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h3 className="font-serif text-2xl font-bold">
              Live MOQ Progress in Your Cart
            </h3>
            <p className="text-xs text-charcoal-300 leading-relaxed">
              When adding items to your cart, our interactive progress indicator calculates your pieces in real-time and informs you exactly how many units are required to unlock wholesale quotation checkout.
            </p>
          </div>

          <Link
            href="/catalogue"
            className="px-6 py-3.5 bg-gold-500 hover:bg-gold-600 text-charcoal-950 font-bold text-xs uppercase tracking-wider rounded transition flex items-center gap-2 shrink-0"
          >
            <span>Start Building Cart</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </section>
      </div>
      </div>
    </>
  );
}
