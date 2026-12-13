import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { JsonLd } from '@/components/seo/JsonLd';
import { buildBreadcrumbSchema, buildMetadata } from '@/lib/seo';
import { ArrowLeft, ArrowRight, Factory, ShieldCheck, Layers, Award, Sparkles, MapPin, CheckCircle } from 'lucide-react';

export const metadata = buildMetadata({
  title: "Women's Western Wear Manufacturing Facility in Surat, India",
  description:
    "Explore iQueen Lifestyle's apparel manufacturing capabilities in Surat, Gujarat — CMT & Full Package FOB production, AQL 2.5 quality control, and private-label services.",
  path: '/manufacturing',
});

export default function ManufacturingPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Manufacturing', path: '/manufacturing' },
        ])}
      />
      <div className="space-y-10 sm:space-y-16 pb-14 sm:pb-24">
      {/* Header Banner */}
      <section className="bg-charcoal-950 text-white py-12 sm:py-20 border-b border-charcoal-800 relative overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <Image
            src="https://images.unsplash.com/photo-1558769132-cb1aea458c5e?q=80&w=2000&auto=format&fit=crop"
            alt="iQueen Lifestyle Manufacturing"
            fill
            className="object-cover"
          />
        </div>
        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-charcoal-400 hover:text-gold-400 transition mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
          </Link>
          <div className="text-[10px] font-bold tracking-widest3 uppercase text-gold-400">
            Industrial Craftsmanship
          </div>
          <h1 className="font-serif text-3xl sm:text-6xl font-bold">
            Our Manufacturing Facility
          </h1>
          <p className="max-w-2xl mx-auto text-xs sm:text-sm text-charcoal-300 font-light leading-relaxed">
            Engineered Western wear manufacturing situated in the textile capital of India — Surat, Gujarat. Blending precision patterning, agile sewing lines, and stringent AQL 2.5 quality control.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Core Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-8">
          <div className="p-5 sm:p-8 rounded-xl bg-white border border-charcoal-200 shadow-luxury space-y-3">
            <div className="p-3 w-fit rounded-lg bg-champagne-100 text-gold-800">
              <Factory className="w-6 h-6" />
            </div>
            <h2 className="font-serif text-xl font-bold text-charcoal-900">
              CMT &amp; Full Package (FOB)
            </h2>
            <p className="text-xs text-charcoal-600 leading-relaxed">
              We offer both Cut-Make-Trim (CMT) services using client-nominated fabrics and Full-Package manufacturing encompassing fabric procurement, grading, custom dyeing, stitching, and finishing.
            </p>
          </div>

          <div className="p-5 sm:p-8 rounded-xl bg-white border border-charcoal-200 shadow-luxury space-y-3">
            <div className="p-3 w-fit rounded-lg bg-champagne-100 text-gold-800">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h2 className="font-serif text-xl font-bold text-charcoal-900">
              AQL 2.5 Quality Assurance
            </h2>
            <p className="text-xs text-charcoal-600 leading-relaxed">
              Every production batch is audited at 4 stages: raw fabric roll inspection (4-point system), cut piece verification, in-line assembly checks, and final 100% pre-packing audit.
            </p>
          </div>

          <div className="p-5 sm:p-8 rounded-xl bg-white border border-charcoal-200 shadow-luxury space-y-3">
            <div className="p-3 w-fit rounded-lg bg-champagne-100 text-gold-800">
              <Layers className="w-6 h-6" />
            </div>
            <h2 className="font-serif text-xl font-bold text-charcoal-900">
              Private Label Customization
            </h2>
            <p className="text-xs text-charcoal-600 leading-relaxed">
              Complete custom branding capabilities including woven neck labels, recycled poly hangtags, engraved metal hardware, custom barcoding, and carton packing for direct retail distribution.
            </p>
          </div>
        </div>

        {/* Manufacturing Flow */}
        <section className="space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-[10px] font-bold tracking-widest2 uppercase text-gold-700">
              Production Journey
            </span>
            <h2 className="font-serif text-3xl font-bold text-charcoal-900">
              From Digital Silhouette to Export Container
            </h2>
            <p className="text-xs text-charcoal-500">
              Step-by-step transparency through every phase of international garment creation.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 bg-champagne-50/50 rounded-xl border border-charcoal-200 space-y-2">
              <div className="font-mono text-xs font-bold text-gold-700">Phase 01</div>
              <h4 className="font-serif text-lg font-bold text-charcoal-900">Tech-Pack &amp; Pattern Grading</h4>
              <p className="text-xs text-charcoal-600">
                Precision pattern grading to international fit standards (UK, European, and US size charts) ensuring impeccable drape and posture.
              </p>
            </div>

            <div className="p-6 bg-champagne-50/50 rounded-xl border border-charcoal-200 space-y-2">
              <div className="font-mono text-xs font-bold text-gold-700">Phase 02</div>
              <h4 className="font-serif text-lg font-bold text-charcoal-900">Fabric Sourcing &amp; Testing</h4>
              <p className="text-xs text-charcoal-600">
                Direct access to Surat&apos;s premium weaving and knitting mills for georgettes, satins, crepes, linens, organza, and suiting blends.
              </p>
            </div>

            <div className="p-6 bg-champagne-50/50 rounded-xl border border-charcoal-200 space-y-2">
              <div className="font-mono text-xs font-bold text-gold-700">Phase 03</div>
              <h4 className="font-serif text-lg font-bold text-charcoal-900">Precision Cutting &amp; Assembly</h4>
              <p className="text-xs text-charcoal-600">
                Laser-aligned lay cutting followed by specialized stitching lines equipped for delicate rolled hems, structured shoulder pads, and clean french seams.
              </p>
            </div>

            <div className="p-6 bg-champagne-50/50 rounded-xl border border-charcoal-200 space-y-2">
              <div className="font-mono text-xs font-bold text-gold-700">Phase 04</div>
              <h4 className="font-serif text-lg font-bold text-charcoal-900">Export Packing &amp; Dispatch</h4>
              <p className="text-xs text-charcoal-600">
                Steam pressing, individual polybagging, carton consolidation, and palletization for ocean container loading or express air cargo.
              </p>
            </div>
          </div>
        </section>

        {/* Location Box */}
        <section className="p-5 sm:p-8 rounded-xl bg-charcoal-900 text-white flex flex-col md:flex-row items-center justify-between gap-5 sm:gap-6">
          <div className="space-y-2 max-w-xl">
            <span className="text-[10px] font-bold tracking-widest2 uppercase text-gold-400">
              Factory Location &amp; Showroom — Surat, Gujarat
            </span>
            <h3 className="font-serif text-2xl font-bold">
              Visit Our Production Facility in Surat, Gujarat
            </h3>
            <p className="text-xs text-charcoal-300 leading-relaxed">
              We welcome prospective international buyers, brand designers, and retail sourcing managers for scheduled factory tours and showroom fabric evaluations across our Duchess Satin, Crepe, Georgette, Viscose, European Linen, and Rib Cotton wholesale lines.
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              <Link
                href="/catalogue/category/dresses"
                className="text-[11px] px-3 py-1 rounded-full bg-white/10 text-gold-300 hover:bg-gold-500 hover:text-charcoal-950 transition"
              >
                Wholesale Dresses
              </Link>
              <Link
                href="/catalogue/category/co-ord-sets"
                className="text-[11px] px-3 py-1 rounded-full bg-white/10 text-gold-300 hover:bg-gold-500 hover:text-charcoal-950 transition"
              >
                Co-ord Sets
              </Link>
              <Link
                href="/catalogue/category/tops"
                className="text-[11px] px-3 py-1 rounded-full bg-white/10 text-gold-300 hover:bg-gold-500 hover:text-charcoal-950 transition"
              >
                Tops &amp; Crop Tops
              </Link>
              <Link
                href="/catalogue/category/outerwear"
                className="text-[11px] px-3 py-1 rounded-full bg-white/10 text-gold-300 hover:bg-gold-500 hover:text-charcoal-950 transition"
              >
                Blazers &amp; Outerwear
              </Link>
            </div>
            <div className="text-xs text-charcoal-400 font-mono pt-1">
              U- 22-23, Upper Floor, Kuberji World, Surat - Kadodara Rd, Saroli, Surat, Gujarat 395010
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0">
            <Link
              href="/contact"
              className="px-6 py-3 bg-gold-500 hover:bg-gold-600 text-charcoal-950 font-bold text-xs uppercase tracking-wider rounded transition"
            >
              Schedule Factory Visit
            </Link>
            <a
              href="https://wa.me/919601193420?text=Hello%20iQueen%20Lifestyle,%20I%20would%20like%20to%20inquire%20about%20visiting%20your%20manufacturing%20facility%20in%20Surat."
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider rounded transition"
            >
              WhatsApp Merchandiser
            </a>
          </div>
        </section>
      </div>
      </div>
    </>
  );
}
