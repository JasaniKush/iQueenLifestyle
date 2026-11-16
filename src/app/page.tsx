import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { initialProducts, initialCollections } from '@/lib/sample-data';
import {
  ArrowRight,
  ShieldCheck,
  Globe,
  Sparkles,
  Layers,
  Scissors,
  CheckCircle2,
  FileSpreadsheet,
  Lock,
} from 'lucide-react';

export default function HomePage() {
  const featuredProducts = initialProducts.filter((p) => p.is_featured);

  return (
    <div className="space-y-24 pb-20">
      {/* 1. HERO SECTION */}
      <section className="relative min-h-[85vh] flex items-center justify-center bg-charcoal-950 overflow-hidden text-white">
        {/* Background Image with elegant editorial tint */}
        <div className="absolute inset-0 z-0">
          <Image
            src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=2000&auto=format&fit=crop"
            alt="iQueen Lifestyle Haute Couture Western Wear Collection"
            fill
            priority
            className="object-cover object-center opacity-40 scale-105 transition-transform duration-1000"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950 via-charcoal-950/40 to-transparent" />
        </div>

        {/* Hero Content */}
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6 pt-12 pb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold-500/20 border border-gold-400/40 text-gold-300 text-xs tracking-widest3 uppercase font-medium">
            <Sparkles className="w-3.5 h-3.5 text-gold-400" />
            International Western Wear Manufacturer
          </div>

          <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-white leading-tight">
            Tailored for the World. <br />
            <span className="italic font-light text-gold-300">
              Fashion Beyond Borders.
            </span>
          </h1>

          <p className="max-w-2xl mx-auto text-sm sm:text-base text-charcoal-200 font-light leading-relaxed">
            iQueen Lifestyle engineers high-grade women&apos;s Western wear for international fashion brands, boutique chains, and global department stores. Powered by in-house manufacturing and precision multimodal AI digital cataloguing.
          </p>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/register"
              className="w-full sm:w-auto px-8 py-3.5 bg-gold-500 hover:bg-gold-600 text-charcoal-950 font-semibold text-xs uppercase tracking-widest2 rounded transition shadow-lg flex items-center justify-center gap-2"
            >
              <span>Apply for Wholesale Access</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              href="/collections"
              className="w-full sm:w-auto px-8 py-3.5 bg-white/10 hover:bg-white/20 text-white font-medium text-xs uppercase tracking-widest2 rounded border border-white/20 transition backdrop-blur-xs"
            >
              Explore Lookbooks
            </Link>
          </div>

          <div className="pt-8 flex flex-wrap items-center justify-center gap-6 sm:gap-12 text-xs text-charcoal-400">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-gold-400" /> Quotation-Based B2B Trade
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-gold-400" /> Private Label & OEM/ODM
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-gold-400" /> Direct FOB Mumbai Shipping
            </span>
          </div>
        </div>
      </section>

      {/* 2. INTRODUCTION & CORE VALUE PROPOSITION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 space-y-5">
            <div className="text-[11px] font-bold uppercase tracking-widest2 text-gold-700">
              The Manufacturer&apos;s Advantage
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal-900 leading-snug">
              Bridging haute Western design with industrial manufacturing scale.
            </h2>
            <p className="text-xs sm:text-sm text-charcoal-600 leading-relaxed">
              Headquartered in Mumbai&apos;s specialized export apparel zone, iQueen Lifestyle provides overseas buyers direct factory pricing, structured quality assurance, and agile production turnaround for seasonal drops.
            </p>
            <p className="text-xs sm:text-sm text-charcoal-600 leading-relaxed">
              From sophisticated tailored power blazers to crinkle georgette tiered dresses and European linen co-ord sets, every garment is graded to international fit standards.
            </p>

            <div className="pt-4 grid grid-cols-2 gap-4">
              <div className="p-4 rounded border border-charcoal-200 bg-champagne-50/30">
                <div className="font-serif text-2xl font-bold text-charcoal-900">
                  150,000+
                </div>
                <div className="text-[11px] text-charcoal-500 uppercase tracking-wider font-semibold mt-1">
                  Monthly Garment Capacity
                </div>
              </div>
              <div className="p-4 rounded border border-charcoal-200 bg-champagne-50/30">
                <div className="font-serif text-2xl font-bold text-charcoal-900">
                  24+
                </div>
                <div className="text-[11px] text-charcoal-500 uppercase tracking-wider font-semibold mt-1">
                  Global Export Countries
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 gap-4">
            <div className="space-y-4">
              <div className="relative h-72 rounded-lg overflow-hidden shadow-luxury">
                <Image
                  src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=800&auto=format&fit=crop"
                  alt="Western ready-to-wear dress manufacturing"
                  fill
                  className="object-cover hover:scale-105 transition duration-500"
                />
              </div>
              <div className="p-4 rounded-lg bg-charcoal-900 text-white space-y-1">
                <div className="text-[10px] uppercase tracking-widest text-gold-400 font-bold">
                  Fabric Sourcing
                </div>
                <div className="text-xs text-charcoal-300">
                  Certified linens, viscose twills, duchess satins, and sustainable cottons.
                </div>
              </div>
            </div>

            <div className="space-y-4 pt-8">
              <div className="p-4 rounded-lg bg-gold-50 border border-gold-200 space-y-1">
                <div className="text-[10px] uppercase tracking-widest text-gold-800 font-bold">
                  Quality Standard
                </div>
                <div className="text-xs text-charcoal-700">
                  AQL 2.5 inspection with tensile tear tests and colorfastness validation.
                </div>
              </div>
              <div className="relative h-72 rounded-lg overflow-hidden shadow-luxury">
                <Image
                  src="https://images.unsplash.com/photo-1539109136881-3be0616acf4b?q=80&w=800&auto=format&fit=crop"
                  alt="Tailored suiting and co-ord sets"
                  fill
                  className="object-cover hover:scale-105 transition duration-500"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. FEATURED COLLECTIONS LOOKBOOK */}
      <section className="bg-champagne-50/50 py-20 border-y border-gold-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-[10px] font-bold tracking-widest2 text-gold-700 uppercase">
                Curated Lookbooks
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal-900 mt-1">
                Women&apos;s Western Wear Collections
              </h2>
            </div>
            <Link
              href="/collections"
              className="text-xs font-semibold uppercase tracking-widest text-charcoal-900 hover:text-gold-700 flex items-center gap-1.5 transition"
            >
              <span>View All Collections</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {initialCollections.map((col) => (
              <Link
                key={col.id}
                href={`/collections/${col.slug}`}
                className="group block bg-white rounded-lg overflow-hidden border border-charcoal-200/80 hover:border-gold-400 hover:shadow-luxury-hover transition duration-300"
              >
                <div className="relative h-72 bg-charcoal-100 overflow-hidden">
                  <Image
                    src={col.cover_image_url}
                    alt={col.title}
                    fill
                    className="object-cover group-hover:scale-105 transition duration-500"
                  />
                  <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-xs text-[10px] font-semibold tracking-wider px-2 py-0.5 rounded text-charcoal-900">
                    {col.season_year}
                  </div>
                </div>

                <div className="p-5 space-y-2">
                  <h3 className="font-serif text-lg font-bold text-charcoal-900 group-hover:text-gold-700 transition">
                    {col.title}
                  </h3>
                  <p className="text-xs text-charcoal-500 line-clamp-2">
                    {col.description}
                  </p>
                  <div className="pt-2 text-[11px] font-semibold text-gold-700 uppercase tracking-wider flex items-center gap-1">
                    <span>View Styles</span>
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. FEATURED PRODUCTS & GATED PRIVATE CATALOGUE PREVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-[10px] font-bold tracking-widest2 text-gold-700 uppercase">
            Product Previews
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal-900">
            Signature Western Wear Silhouettes
          </h2>
          <p className="text-xs sm:text-sm text-charcoal-500">
            A small sampling of our current production run. Complete technical specifications, size grading tables, and bulk quotation requests are reserved for verified wholesale buyers.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {featuredProducts.slice(0, 3).map((prod) => (
            <div
              key={prod.id}
              className="group bg-white rounded-lg border border-charcoal-200 overflow-hidden hover:border-gold-400 hover:shadow-luxury transition duration-300 flex flex-col"
            >
              <div className="relative h-96 bg-charcoal-100 overflow-hidden">
                {prod.images?.[0]?.image_url && (
                  <Image
                    src={prod.images[0].image_url}
                    alt={prod.title}
                    fill
                    className="object-cover group-hover:scale-105 transition duration-500"
                  />
                )}
                <div className="absolute top-3 left-3 bg-charcoal-900/80 backdrop-blur-xs text-gold-300 font-mono text-[10px] font-bold px-2 py-0.5 rounded">
                  {prod.sku}
                </div>
                <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-xs text-charcoal-800 text-[10px] font-semibold px-2 py-0.5 rounded uppercase tracking-wider">
                  {prod.category}
                </div>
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
                </div>

                <div className="pt-3 border-t border-charcoal-100 flex items-center justify-between">
                  <div className="text-[11px] text-gold-800 font-medium">
                    MOQ: {prod.variants?.[0]?.moq || 50} pcs/color
                  </div>
                  <Link
                    href={`/catalogue/${prod.id}`}
                    className="text-xs font-semibold px-3 py-1.5 bg-charcoal-900 text-white group-hover:bg-gold-600 rounded transition flex items-center gap-1"
                  >
                    <span>View Specs & RFQ</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Private Catalogue Access Banner */}
        <div className="p-8 rounded-xl bg-charcoal-900 text-white flex flex-col md:flex-row items-center justify-between gap-6 border border-gold-500/30">
          <div className="space-y-2 text-center md:text-left">
            <div className="inline-flex items-center gap-1.5 text-xs text-gold-400 font-semibold uppercase tracking-wider">
              <Lock className="w-3.5 h-3.5" />
              Private B2B Catalogue Access
            </div>
            <h3 className="font-serif text-2xl font-bold">
              Looking for our complete 500+ design lookbook?
            </h3>
            <p className="text-xs text-charcoal-300 max-w-xl">
              To protect our international clients&apos; exclusive retail designs, complete product lines, graded tech-packs, and FOB price calculators are unlocked only for registered buyers.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 flex-shrink-0">
            <Link
              href="/register"
              className="px-6 py-3 bg-gold-500 hover:bg-gold-600 text-charcoal-950 font-semibold text-xs uppercase tracking-widest rounded transition text-center"
            >
              Register as Buyer
            </Link>
            <Link
              href="/login"
              className="px-6 py-3 bg-charcoal-800 hover:bg-charcoal-700 text-white font-medium text-xs uppercase tracking-widest rounded transition text-center border border-charcoal-700"
            >
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* 5. MANUFACTURING & EXPORT CAPABILITIES */}
      <section className="bg-charcoal-950 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-[10px] font-bold tracking-widest3 text-gold-400 uppercase">
              Industrial Excellence
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-white">
              End-to-End Export Infrastructure
            </h2>
            <p className="text-xs sm:text-sm text-charcoal-400">
              Modern garment manufacturing facility optimized for Western silhouettes, high-complexity tailoring, and global shipping.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6 rounded-lg bg-charcoal-900/80 border border-charcoal-800 space-y-4">
              <div className="w-12 h-12 rounded-lg bg-gold-500/10 text-gold-400 flex items-center justify-center">
                <Scissors className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-bold text-white">
                CAD Pattern Grading & Precision Cutting
              </h3>
              <p className="text-xs text-charcoal-400 leading-relaxed">
                Automated Gerber CAD spreading and computer-controlled cutters deliver millimeter accuracy across European (UK 6-18, EU 34-46) and North American size ranges.
              </p>
            </div>

            <div className="p-6 rounded-lg bg-charcoal-900/80 border border-charcoal-800 space-y-4">
              <div className="w-12 h-12 rounded-lg bg-gold-500/10 text-gold-400 flex items-center justify-center">
                <Layers className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-bold text-white">
                Dedicated Sample & Prototyping Unit
              </h3>
              <p className="text-xs text-charcoal-400 leading-relaxed">
                Rapid turnaround fit samples, counter samples, and salesman samples delivered within 5 to 7 working days via DHL express courier before bulk sign-off.
              </p>
            </div>

            <div className="p-6 rounded-lg bg-charcoal-900/80 border border-charcoal-800 space-y-4">
              <div className="w-12 h-12 rounded-lg bg-gold-500/10 text-gold-400 flex items-center justify-center">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-bold text-white">
                Ethical Audit & Social Compliance
              </h3>
              <p className="text-xs text-charcoal-400 leading-relaxed">
                SEDEX SMETA 4-Pillar compliant manufacturing, adhering to strict fair wage practices, zero child labor, safe work floors, and chemical safety norms.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. WHOLESALE BUYER CALL-TO-ACTION */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
        <span className="text-[10px] font-bold tracking-widest3 text-gold-700 uppercase">
          Partner with iQueen Lifestyle
        </span>
        <h2 className="font-serif text-3xl sm:text-5xl font-bold text-charcoal-900">
          Ready to scale your next Western wear collection?
        </h2>
        <p className="max-w-xl mx-auto text-xs sm:text-sm text-charcoal-600">
          Join our network of boutique chains, e-commerce labels, and department store buyers. Request quotation samples or schedule an export consultation today.
        </p>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/register"
            className="w-full sm:w-auto px-8 py-3.5 bg-charcoal-900 hover:bg-gold-600 text-white font-semibold text-xs uppercase tracking-widest rounded transition shadow-md"
          >
            Apply for Buyer Account
          </Link>
          <Link
            href="/contact"
            className="w-full sm:w-auto px-8 py-3.5 bg-champagne-100 hover:bg-champagne-200 text-charcoal-900 font-semibold text-xs uppercase tracking-widest rounded border border-gold-300 transition"
          >
            Contact Export Desk
          </Link>
        </div>
      </section>
    </div>
  );
}
