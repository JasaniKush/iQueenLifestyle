import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { JsonLd } from '@/components/seo/JsonLd';
import { buildBreadcrumbSchema, buildMetadata } from '@/lib/seo';
import {
  Globe,
  Award,
  ShieldCheck,
  Factory,
  Sparkles,
  CheckCircle,
  Truck,
  ArrowRight,
} from 'lucide-react';

export const metadata = buildMetadata({
  title: "About Us — Women's Western Wear Manufacturer in India",
  description:
    "Discover iQueen Lifestyle, a Surat-based manufacturer, bulk wholesale supplier, and international exporter of contemporary women's Western wear.",
  path: '/about',
});

export default function AboutPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'About Us', path: '/about' },
        ])}
      />
      <div className="space-y-12 sm:space-y-20 pb-12 sm:pb-20">
      {/* Header Banner */}
      <section className="bg-charcoal-950 text-white py-12 sm:py-20 border-b border-charcoal-800 relative overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <Image
            src="https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=2000&auto=format&fit=crop"
            alt="iQueen Lifestyle Manufacturing"
            fill
            className="object-cover"
          />
        </div>
        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <span className="text-[10px] font-bold tracking-widest3 uppercase text-gold-400">
            About iQueen Lifestyle
          </span>
          <h1 className="font-serif text-3xl sm:text-6xl font-bold">
            Fashion Beyond Borders.
          </h1>
          <p className="max-w-2xl mx-auto text-xs sm:text-sm text-charcoal-300 font-light leading-relaxed">
            Founded with the conviction that international fashion demands uncompromised tailoring and dependable supply chains, iQueen Lifestyle has grown into a premier Western wear export powerhouse.
          </p>
        </div>
      </section>

      {/* Company Overview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-12 items-center">
          <div className="space-y-6">
            <span className="text-[10px] font-bold tracking-widest2 uppercase text-gold-700">
              Our Manufacturing Heritage
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal-900 leading-tight">
              Specialized in high-grade women&apos;s Western wear for global brands.
            </h2>
            <p className="text-xs sm:text-sm text-charcoal-600 leading-relaxed">
              Based in Surat, Gujarat, India—the nation&apos;s foremost textile and apparel manufacturing capital—iQueen Lifestyle operates state-of-the-art cut, make, and trim (CMT) and fully factored manufacturing operations.
            </p>
            <p className="text-xs sm:text-sm text-charcoal-600 leading-relaxed">
              We specialize exclusively in women&apos;s Western wear silhouettes: structured evening gowns, sharp tailored suiting, matching co-ord sets, tiered vacation dresses, fluid organza blouses, and wide-leg trousers.
            </p>

            <div className="space-y-3 pt-2">
              <div className="flex items-start gap-3">
                <CheckCircle className="w-4 h-4 text-gold-600 mt-0.5 flex-shrink-0" />
                <span className="text-xs text-charcoal-700">
                  <strong>Direct Export Pricing:</strong> Bypassing trading intermediaries to provide transparent FOB and CIF global rates.
                </span>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="w-4 h-4 text-gold-600 mt-0.5 flex-shrink-0" />
                <span className="text-xs text-charcoal-700">
                  <strong>Western Fit Mastery:</strong> Tailored specifically to European and North American grading charts.
                </span>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="w-4 h-4 text-gold-600 mt-0.5 flex-shrink-0" />
                <span className="text-xs text-charcoal-700">
                  <strong>Digital First Catalogue:</strong> Comprehensive digital catalogues with full specifications and traceability for international buyers.
                </span>
              </div>
            </div>
          </div>

          <div className="relative h-56 sm:h-96 lg:h-[480px] rounded-lg overflow-hidden shadow-luxury">
            <Image
              src="https://images.unsplash.com/photo-1548624313-0396c75e4b1a?q=80&w=1000&auto=format&fit=crop"
              alt="Quality tailoring and inspection"
              fill
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* Global Footprint */}
      <section className="bg-champagne-50/50 py-10 sm:py-16 border-y border-gold-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-[10px] font-bold tracking-widest2 uppercase text-gold-700">
              International Markets
            </span>
            <h2 className="font-serif text-3xl font-bold text-charcoal-900">
              Trusted by Wholesale Buyers Across 4 Continents
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 bg-white rounded-lg border border-charcoal-200 space-y-2">
              <h3 className="font-serif text-lg font-bold text-charcoal-900">
                Europe & UK
              </h3>
              <p className="text-xs text-charcoal-500">
                Supplying boutique chains and department stores in the United Kingdom, France, Germany, Scandinavia, and Spain.
              </p>
            </div>

            <div className="p-6 bg-white rounded-lg border border-charcoal-200 space-y-2">
              <h3 className="font-serif text-lg font-bold text-charcoal-900">
                Middle East & GCC
              </h3>
              <p className="text-xs text-charcoal-500">
                High-end evening and modest Western collections exported to UAE, Saudi Arabia, Qatar, and Kuwait.
              </p>
            </div>

            <div className="p-6 bg-white rounded-lg border border-charcoal-200 space-y-2">
              <h3 className="font-serif text-lg font-bold text-charcoal-900">
                North America
              </h3>
              <p className="text-xs text-charcoal-500">
                Custom private-label lines for rapid-turnaround digital fashion brands and multi-door boutiques across the USA and Canada.
              </p>
            </div>

            <div className="p-6 bg-white rounded-lg border border-charcoal-200 space-y-2">
              <h3 className="font-serif text-lg font-bold text-charcoal-900">
                Australia & APAC
              </h3>
              <p className="text-xs text-charcoal-500">
                Resort wear, breathable linen sets, and vacation lines shipped to Melbourne, Sydney, and Singapore retailers.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-4xl mx-auto px-4 text-center space-y-5">
        <h2 className="font-serif text-3xl font-bold text-charcoal-900">
          Begin your wholesale sourcing partnership.
        </h2>
        <p className="text-xs text-charcoal-500 max-w-md mx-auto">
          Contact our international trade directors to discuss custom sample developments, factory capacity bookings, and volume price matrices.
        </p>
        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/catalogue"
            className="inline-flex items-center gap-2 px-7 py-3.5 bg-charcoal-900 hover:bg-gold-600 text-white font-semibold text-xs uppercase tracking-widest rounded transition"
          >
            <span>Explore Wholesale Catalogue</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/manufacturing"
            className="inline-flex items-center gap-2 px-6 py-3.5 bg-white border border-charcoal-300 hover:border-gold-500 text-charcoal-900 font-semibold text-xs uppercase tracking-widest rounded transition"
          >
            <span>Manufacturing &amp; Quality</span>
          </Link>
          <Link
            href="/register"
            className="inline-flex items-center gap-2 px-6 py-3.5 bg-gold-500 hover:bg-gold-600 text-charcoal-950 font-semibold text-xs uppercase tracking-widest rounded transition"
          >
            <span>Apply as Wholesale Partner</span>
          </Link>
        </div>
      </section>
      </div>
    </>
  );
}
