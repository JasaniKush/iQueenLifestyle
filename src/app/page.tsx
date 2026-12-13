import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { dataStore } from '@/lib/data-store';
import { JsonLd } from '@/components/seo/JsonLd';
import { buildFaqPageSchema, buildMetadata, buildProductAltText } from '@/lib/seo';
import {
  ArrowRight,
  ShieldCheck,
  Globe,
  Sparkles,
  Layers,
  Scissors,
  CheckCircle2,
  Lock,
  MessageSquare,
  Package,
} from 'lucide-react';

export const revalidate = 60;

export const metadata = buildMetadata({
  title: 'iQueen Lifestyle — International Fashion Catalogue & Wholesale Platform',
  description:
    "iQueen Lifestyle is a women's western wear manufacturer and wholesale exporter from India. Explore our fashion collections and connect with us for bulk wholesale enquiries.",
  path: '/',
  absoluteTitle: true,
});

const HOMEPAGE_FAQS = [
  {
    q: 'What is the Minimum Order Quantity (MOQ) at iQueen Lifestyle?',
    a: 'Our wholesale MOQ is 100 pieces across your combined cart. Boutiques and retail buyers can mix multiple Western wear styles rather than ordering 100 pieces of a single design.',
  },
  {
    q: 'Does iQueen Lifestyle supply international boutiques and wholesalers?',
    a: 'Yes. Based in Surat, Gujarat, India, we manufacture and export women’s Western wear worldwide under FOB, CIF, and EXW shipping terms.',
  },
  {
    q: 'Can I request custom sizing, colours, or private labeling?',
    a: 'Yes. Select your desired style quantities and connect directly via our Wholesale Cart RFQ or WhatsApp Quote to discuss size distributions, custom colours, private-label tags, and export packaging.',
  },
  {
    q: 'How do I access the full wholesale catalogue and submit an enquiry?',
    a: 'Browse our collections and catalogue teasers publicly, or register for a verified wholesale buyer account to unlock full specifications and submit formal Requests for Quotation (RFQ).',
  },
];

export default async function HomePage() {
  const [publishedProducts, initialCollections, activeCategories] = await Promise.all([
    dataStore.getProducts({ status: 'published' }),
    dataStore.getCollections(),
    dataStore.getCategories({ activeOnly: true, includeCounts: false }),
  ]);
  const featured = publishedProducts.filter((p) => p.is_featured);
  const featuredProducts = featured.length > 0 ? featured : publishedProducts.slice(0, 4);

  return (
    <>
      <JsonLd data={buildFaqPageSchema(HOMEPAGE_FAQS)} />
      <div className="space-y-14 sm:space-y-20 lg:space-y-24 pb-16 sm:pb-20 overflow-x-hidden">
        {/* 1. HERO SECTION — Full-Viewport Editorial Campaign Composition */}
      <section className="hero-fullscreen relative w-full flex flex-col md:flex-row md:items-center bg-[#0A0A0A] overflow-hidden text-white">
        {/* Mobile Campaign Visual (< 768px): Dedicated WebP crop keeping both models & outfits clear below floating glass nav */}
        <div className="hero-mobile-visual md:hidden relative w-full shrink-0 overflow-hidden bg-[#0A0A0A]">
          <img
            src="/hero-campaign-mobile.webp"
            alt="iQueen Lifestyle Haute Couture Western Wear Collection"
            width={1080}
            height={1102}
            loading="eager"
            fetchPriority="high"
            decoding="sync"
            className="w-full h-full object-cover object-[50%_10%]"
          />
          {/* Subtle top protection for floating glass navbar & seamless bottom fade into text */}
          <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#0A0A0A]/55 via-[#0A0A0A]/20 to-transparent pointer-events-none" />
          <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0A0A0A] via-[#0A0A0A]/65 to-transparent pointer-events-none" />
        </div>

        {/* Tablet (768px–1023px) & Laptop/Desktop (1024px+) Campaign Background — serves exact 1.1MB 6688x3764 WebP on 1024px+ */}
        <div className="hidden md:block absolute inset-0 z-0">
          <picture className="block w-full h-full">
            <source media="(min-width: 1024px)" srcSet="/hero-campaign.webp" type="image/webp" />
            <img
              src="/hero-campaign-tablet.webp"
              alt="iQueen Lifestyle Haute Couture Western Wear Collection"
              loading="eager"
              fetchPriority="high"
              decoding="sync"
              className="w-full h-full object-cover object-[85%_12%] lg:object-[72%_16%] xl:object-[center_14%]"
            />
          </picture>
          {/* Localized left editorial scrim so white/gold text stays crisp while models on right stay untouched */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A0A0A]/90 via-[#111111]/62 md:via-[#111111]/55 lg:via-[#111111]/38 to-transparent" />
          <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#0A0A0A]/40 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0A0A0A]/75 via-[#0A0A0A]/25 to-transparent" />
        </div>

        {/* Hero Content: Left-Aligned in Negative Space (Desktop/Laptop/Tablet) & Cleanly Framed Below Image (Mobile) */}
        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex-1 md:flex-initial flex items-center">
          <div className="w-full max-w-xl md:max-w-[390px] lg:max-w-[500px] xl:max-w-[560px] text-left space-y-3.5 sm:space-y-5 -mt-4 md:mt-0 pb-7 pt-1 md:pt-24 md:pb-12 lg:pt-28 lg:pb-14">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C5A059]/20 border border-[#C5A059]/45 text-[#DBC187] text-[10px] sm:text-xs tracking-widest2 uppercase font-medium backdrop-blur-xs">
              <Sparkles className="w-3.5 h-3.5 text-[#C5A059] shrink-0" />
              <span>Direct Western Wear Manufacturer</span>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl md:text-[42px] lg:text-5xl xl:text-6xl font-bold tracking-tight text-white leading-[1.08]">
              Tailored for the World. <br />
              <span className="italic font-light text-[#DBC187]">
                Fashion Beyond Borders.
              </span>
            </h1>

            <p className="max-w-lg text-xs sm:text-sm lg:text-[15px] text-white/85 font-light leading-relaxed">
              Direct factory manufacturing of premium women&apos;s Western wear for global boutique chains, retail distributors, and private labels. Combined wholesale MOQ of 100 pieces across complete orders.
            </p>

            <div className="pt-1 sm:pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-start gap-3 sm:gap-3.5 w-full sm:w-auto">
              <Link
                href="/catalogue"
                className="w-full sm:w-auto px-6 lg:px-7 py-3.5 bg-[#C5A059] hover:bg-[#84652A] text-[#0A0A0A] hover:text-white font-semibold text-xs uppercase tracking-widest rounded-full transition shadow-lg flex items-center justify-center gap-2 active:scale-95 whitespace-nowrap"
              >
                <span>Explore Catalogue</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/register"
                className="w-full sm:w-auto px-6 lg:px-7 py-3.5 bg-white/10 hover:bg-white/20 text-white font-medium text-xs uppercase tracking-widest rounded-full border border-white/25 transition backdrop-blur-sm flex items-center justify-center gap-1.5 whitespace-nowrap"
              >
                <span>Wholesale Buyer Registration</span>
              </Link>
            </div>

            <div className="pt-2 sm:pt-3 flex flex-wrap items-center justify-start gap-x-5 gap-y-2 text-[11px] sm:text-xs text-white/80">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#C5A059] shrink-0" />
                <span>100 Pcs Combined Cart MOQ</span>
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#C5A059] shrink-0" />
                <span>Direct Factory Pricing</span>
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#C5A059] shrink-0" />
                <span>Worldwide FOB/CIF Dispatch</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. INTRODUCTION & CORE VALUE PROPOSITION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-5 space-y-4 sm:space-y-5">
            <div className="text-[10px] sm:text-[11px] font-bold uppercase tracking-widest2 text-gold-700">
              The Manufacturer&apos;s Advantage
            </div>
            <h2 className="font-serif text-2xl sm:text-4xl font-bold text-charcoal-900 leading-snug">
              Bridging haute Western design with industrial manufacturing scale.
            </h2>
            <p className="text-xs sm:text-sm text-charcoal-600 leading-relaxed">
              Headquartered in Surat&apos;s premier textile apparel manufacturing hub, iQueen Lifestyle provides overseas buyers direct factory pricing, structured quality assurance, and agile production turnaround for seasonal drops.
            </p>
            <p className="text-xs sm:text-sm text-charcoal-600 leading-relaxed">
              From sophisticated tailored power blazers to crinkle georgette tiered dresses and European linen co-ord sets, every garment is graded to international fit standards.
            </p>

            <div className="pt-2 sm:pt-4 grid grid-cols-2 gap-3 sm:gap-4">
              <div className="p-3 sm:p-4 rounded border border-charcoal-200 bg-champagne-50/30">
                <div className="font-serif text-xl sm:text-2xl font-bold text-charcoal-900">
                  150,000+
                </div>
                <div className="text-[10px] sm:text-[11px] text-charcoal-500 uppercase tracking-wider font-semibold mt-1">
                  Monthly Capacity
                </div>
              </div>
              <div className="p-3 sm:p-4 rounded border border-charcoal-200 bg-champagne-50/30">
                <div className="font-serif text-xl sm:text-2xl font-bold text-charcoal-900">
                  24+
                </div>
                <div className="text-[10px] sm:text-[11px] text-charcoal-500 uppercase tracking-wider font-semibold mt-1">
                  Export Destinations
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 gap-3 sm:gap-4">
            <div className="space-y-3 sm:space-y-4">
              <div className="relative h-48 sm:h-72 rounded-lg overflow-hidden shadow-luxury">
                <Image
                  src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=800&auto=format&fit=crop"
                  alt="Western ready-to-wear dress manufacturing"
                  fill
                  sizes="(max-width: 768px) 50vw, 400px"
                  className="object-cover hover:scale-105 transition duration-500"
                />
              </div>
              <div className="p-3 sm:p-4 rounded-lg bg-charcoal-900 text-white space-y-1">
                <div className="text-[9px] sm:text-[10px] uppercase tracking-widest text-gold-400 font-bold">
                  Fabric Sourcing
                </div>
                <div className="text-[11px] sm:text-xs text-charcoal-300">
                  Certified linens, viscose twills, satins, and organic cottons.
                </div>
              </div>
            </div>

            <div className="space-y-3 sm:space-y-4 pt-4 sm:pt-8">
              <div className="p-3 sm:p-4 rounded-lg bg-gold-50 border border-gold-200 space-y-1">
                <div className="text-[9px] sm:text-[10px] uppercase tracking-widest text-gold-800 font-bold">
                  Quality Standard
                </div>
                <div className="text-[11px] sm:text-xs text-charcoal-700">
                  AQL 2.5 inspection with seam strength and fastness validation.
                </div>
              </div>
              <div className="relative h-48 sm:h-72 rounded-lg overflow-hidden shadow-luxury">
                <Image
                  src="https://images.unsplash.com/photo-1539109136881-3be0616acf4b?q=80&w=800&auto=format&fit=crop"
                  alt="Tailored suiting and co-ord sets"
                  fill
                  sizes="(max-width: 768px) 50vw, 400px"
                  className="object-cover hover:scale-105 transition duration-500"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. FEATURED COLLECTIONS LOOKBOOK (Mobile 2-col, Desktop 4-col) */}
      <section className="bg-champagne-50/50 py-12 sm:py-20 border-y border-gold-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <span className="text-[10px] font-bold tracking-widest2 text-gold-700 uppercase">
                Curated Lookbooks
              </span>
              <h2 className="font-serif text-2xl sm:text-4xl font-bold text-charcoal-900 mt-1">
                Women&apos;s Western Wear Collections
              </h2>
            </div>
            <Link
              href="/collections"
              className="text-xs font-semibold uppercase tracking-widest text-charcoal-900 hover:text-gold-700 flex items-center gap-1.5 transition self-start sm:self-auto"
            >
              <span>View All Collections</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {initialCollections.map((col) => (
              <Link
                key={col.id}
                href={`/collections/${col.slug}`}
                className="group block bg-white rounded-lg overflow-hidden border border-charcoal-200/80 hover:border-gold-400 hover:shadow-luxury-hover transition duration-300"
              >
                <div className="relative h-44 sm:h-64 lg:h-72 bg-charcoal-100 overflow-hidden">
                  <Image
                    src={col.cover_image_url}
                    alt={col.title}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    className="object-cover group-hover:scale-105 transition duration-500"
                  />
                  <div className="absolute top-2 right-2 sm:top-3 sm:right-3 bg-white/90 backdrop-blur-xs text-[9px] sm:text-[10px] font-semibold tracking-wider px-1.5 sm:px-2 py-0.5 rounded text-charcoal-900">
                    {col.season_year}
                  </div>
                </div>

                <div className="p-3 sm:p-5 space-y-1 sm:space-y-2">
                  <h3 className="font-serif text-sm sm:text-lg font-bold text-charcoal-900 group-hover:text-gold-700 transition line-clamp-1">
                    {col.title}
                  </h3>
                  <p className="text-[11px] sm:text-xs text-charcoal-500 line-clamp-2 hidden sm:block">
                    {col.description}
                  </p>
                  <div className="pt-1 text-[10px] sm:text-[11px] font-semibold text-gold-700 uppercase tracking-wider flex items-center gap-1">
                    <span>View Styles</span>
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition" />
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {activeCategories.length > 0 && (
            <div className="pt-2 flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-charcoal-600 mr-1">
                Browse by Category:
              </span>
              {activeCategories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/catalogue/category/${cat.slug}`}
                  className="text-xs px-3.5 py-1.5 rounded-full bg-white border border-charcoal-200 text-charcoal-800 hover:border-gold-500 hover:text-gold-700 transition font-medium"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. FEATURED PRODUCTS & COMBINED CART MOQ HIGHLIGHT (Mobile 2-col, Desktop 3-col) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-1.5 sm:space-y-2">
          <span className="text-[10px] font-bold tracking-widest2 text-gold-700 uppercase">
            Signature Silhouettes
          </span>
          <h2 className="font-serif text-2xl sm:text-4xl font-bold text-charcoal-900">
            Featured Western Wear Catalog
          </h2>
          <p className="text-xs sm:text-sm text-charcoal-500">
            Wholesale export MOQ is 100 pieces for your entire combined cart. Mix and match different designs, sizes, and colours.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6 lg:gap-8">
          {featuredProducts.slice(0, 3).map((prod) => (
            <div
              key={prod.id}
              className="group bg-white rounded-lg border border-charcoal-200 overflow-hidden hover:border-gold-400 hover:shadow-luxury transition duration-300 flex flex-col"
            >
              <div className="relative aspect-[3/4] w-full bg-champagne-50/40 overflow-hidden">
                {prod.images?.[0]?.image_url && (
                  <Image
                    src={prod.images[0].image_url}
                    alt={buildProductAltText(prod)}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-contain p-1 group-hover:scale-105 transition duration-500"
                  />
                )}
                <div className="absolute top-2 left-2 sm:top-3 sm:left-3 bg-charcoal-900/80 backdrop-blur-xs text-gold-300 font-mono text-[9px] sm:text-[10px] font-bold px-1.5 sm:px-2 py-0.5 rounded">
                  {prod.sku}
                </div>
                <div className="absolute top-2 right-2 sm:top-3 sm:right-3 bg-white/90 backdrop-blur-xs text-charcoal-800 text-[9px] sm:text-[10px] font-semibold px-1.5 sm:px-2 py-0.5 rounded uppercase tracking-wider">
                  {prod.category}
                </div>
              </div>

              <div className="p-3 sm:p-5 flex-1 flex flex-col justify-between space-y-2 sm:space-y-4">
                <div className="space-y-1">
                  <h3 className="font-serif text-sm sm:text-lg font-bold text-charcoal-900 group-hover:text-gold-700 transition line-clamp-1">
                    {prod.title}
                  </h3>
                  <p className="text-[11px] sm:text-xs text-charcoal-500 line-clamp-1 sm:line-clamp-2">
                    {prod.description}
                  </p>
                  <div className="text-[10px] sm:text-[11px] text-charcoal-600 pt-0.5">
                    <strong className="text-charcoal-800">Fabric:</strong> {prod.fabric}
                  </div>
                </div>

                <div className="pt-2 sm:pt-3 border-t border-charcoal-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="text-[10px] sm:text-[11px] text-gold-800 font-medium">
                    Cart MOQ: 100 pcs (Mix styles)
                  </div>
                  <Link
                    href={`/catalogue/${prod.id}`}
                    className="w-full sm:w-auto text-center text-xs font-semibold px-3 py-1.5 bg-charcoal-900 text-white group-hover:bg-gold-600 rounded transition flex items-center justify-center gap-1 active:scale-95"
                  >
                    <span>View &amp; Add</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Wholesale Access Banner */}
        <div className="p-5 sm:p-8 rounded-xl bg-charcoal-900 text-white flex flex-col md:flex-row items-center justify-between gap-5 sm:gap-6 border border-gold-500/30">
          <div className="space-y-1.5 sm:space-y-2 text-center md:text-left">
            <div className="inline-flex items-center gap-1.5 text-xs text-gold-400 font-semibold uppercase tracking-wider">
              <Lock className="w-3.5 h-3.5" />
              <span>Private B2B Catalogue Access</span>
            </div>
            <h3 className="font-serif text-xl sm:text-2xl font-bold">
              Looking for our complete export lookbook?
            </h3>
            <p className="text-xs text-charcoal-300 max-w-xl">
              Complete product lines, graded tech-packs, and FOB price calculators are unlocked for registered wholesale buyers.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3 w-full sm:w-auto shrink-0">
            <Link
              href="/register"
              className="w-full sm:w-auto px-6 py-3 bg-gold-500 hover:bg-gold-600 text-charcoal-950 font-semibold text-xs uppercase tracking-widest rounded transition text-center shadow-xs"
            >
              Register as Buyer
            </Link>
            <Link
              href="/login"
              className="w-full sm:w-auto px-6 py-3 bg-charcoal-800 hover:bg-charcoal-700 text-white font-medium text-xs uppercase tracking-widest rounded transition text-center border border-charcoal-700"
            >
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* 5. MANUFACTURING & EXPORT CAPABILITIES */}
      <section className="bg-charcoal-950 text-white py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-14">
          <div className="text-center max-w-2xl mx-auto space-y-1.5 sm:space-y-2">
            <span className="text-[10px] font-bold tracking-widest3 text-gold-400 uppercase">
              Industrial Excellence
            </span>
            <h2 className="font-serif text-2xl sm:text-4xl font-bold text-white">
              End-to-End Export Infrastructure
            </h2>
            <p className="text-xs sm:text-sm text-charcoal-400">
              Modern garment manufacturing facility optimized for Western silhouettes, high-complexity tailoring, and global shipping.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-8">
            <div className="p-5 sm:p-6 rounded-lg bg-charcoal-900/80 border border-charcoal-800 space-y-3 sm:space-y-4">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg bg-gold-500/10 text-gold-400 flex items-center justify-center">
                <Scissors className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <h3 className="font-serif text-lg sm:text-xl font-bold text-white">
                CAD Pattern Grading &amp; Precision Cutting
              </h3>
              <p className="text-xs text-charcoal-400 leading-relaxed">
                Automated Gerber CAD spreading and computer-controlled cutters deliver millimeter accuracy across European (UK 6-18, EU 34-46) and North American size ranges.
              </p>
            </div>

            <div className="p-5 sm:p-6 rounded-lg bg-charcoal-900/80 border border-charcoal-800 space-y-3 sm:space-y-4">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg bg-gold-500/10 text-gold-400 flex items-center justify-center">
                <Layers className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <h3 className="font-serif text-lg sm:text-xl font-bold text-white">
                Dedicated Sample &amp; Prototyping Unit
              </h3>
              <p className="text-xs text-charcoal-400 leading-relaxed">
                Rapid turnaround fit samples, counter samples, and salesman samples delivered within 5 to 7 working days via DHL express courier before bulk sign-off.
              </p>
            </div>

            <div className="p-5 sm:p-6 rounded-lg bg-charcoal-900/80 border border-charcoal-800 space-y-3 sm:space-y-4">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg bg-gold-500/10 text-gold-400 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <h3 className="font-serif text-lg sm:text-xl font-bold text-white">
                Ethical Audit &amp; Social Compliance
              </h3>
              <p className="text-xs text-charcoal-400 leading-relaxed">
                SEDEX SMETA 4-Pillar compliant manufacturing, adhering to strict fair wage practices, zero child labor, safe work floors, and chemical safety norms.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. WHY BOUTIQUES & WHOLESALERS CHOOSE iQUEEN + SPECIALIZED SOURCING GUIDES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-4">
            <span className="text-[10px] font-bold tracking-widest2 text-gold-700 uppercase">
              Wholesale Apparel Sourcing
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal-900">
              Why Boutique Owners &amp; Global Retailers Partner with iQueen Lifestyle
            </h2>
            <p className="text-xs sm:text-sm text-charcoal-600 leading-relaxed">
              As a dedicated women&apos;s Western wear manufacturer and wholesale supplier in Surat, India, we eliminate traditional high per-style minimums so independent boutiques, retail chains, and international distributors can curate diverse assortments in every shipment.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs">
              <Link
                href="/womens-western-wear-manufacturer-india"
                className="p-3.5 rounded-lg border border-charcoal-200 hover:border-gold-400 bg-white transition flex items-center justify-between gap-2 font-semibold text-charcoal-800"
              >
                <span>Western Wear Manufacturer India</span>
                <ArrowRight className="w-3.5 h-3.5 text-gold-600 shrink-0" />
              </Link>
              <Link
                href="/womens-clothing-wholesale-supplier"
                className="p-3.5 rounded-lg border border-charcoal-200 hover:border-gold-400 bg-white transition flex items-center justify-between gap-2 font-semibold text-charcoal-800"
              >
                <span>Clothing Wholesale Supplier</span>
                <ArrowRight className="w-3.5 h-3.5 text-gold-600 shrink-0" />
              </Link>
              <Link
                href="/womens-apparel-exporter-india"
                className="p-3.5 rounded-lg border border-charcoal-200 hover:border-gold-400 bg-white transition flex items-center justify-between gap-2 font-semibold text-charcoal-800"
              >
                <span>Women&apos;s Apparel Exporter</span>
                <ArrowRight className="w-3.5 h-3.5 text-gold-600 shrink-0" />
              </Link>
              <Link
                href="/wholesale-clothing-for-boutiques"
                className="p-3.5 rounded-lg border border-charcoal-200 hover:border-gold-400 bg-white transition flex items-center justify-between gap-2 font-semibold text-charcoal-800"
              >
                <span>Wholesale for Boutiques</span>
                <ArrowRight className="w-3.5 h-3.5 text-gold-600 shrink-0" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-charcoal-900">
                Frequently Asked Wholesale Questions
              </h2>
              <Link
                href="/faq"
                className="text-xs font-semibold text-gold-700 hover:underline flex items-center gap-1"
              >
                <span>All FAQs</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {HOMEPAGE_FAQS.map((faq) => (
                <div
                  key={faq.q}
                  className="p-4 rounded-xl bg-champagne-50/40 border border-charcoal-200 space-y-1.5"
                >
                  <h3 className="font-serif text-sm font-bold text-charcoal-900">
                    {faq.q}
                  </h3>
                  <p className="text-xs text-charcoal-600 leading-relaxed">
                    {faq.a}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 7. WHOLESALE BUYER CALL-TO-ACTION */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4 sm:space-y-6">
        <span className="text-[10px] font-bold tracking-widest3 text-gold-700 uppercase">
          Partner with iQueen Lifestyle
        </span>
        <h2 className="font-serif text-2xl sm:text-4xl lg:text-5xl font-bold text-charcoal-900">
          Ready to scale your next Western wear collection?
        </h2>
        <p className="max-w-xl mx-auto text-xs sm:text-sm text-charcoal-600">
          Join our network of boutique chains, e-commerce labels, and department store buyers. Request quotation samples or schedule an export consultation today.
        </p>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 max-w-md sm:max-w-none mx-auto">
          <Link
            href="/register"
            className="w-full sm:w-auto px-8 py-3.5 bg-charcoal-900 hover:bg-gold-600 text-white font-semibold text-xs uppercase tracking-widest rounded transition shadow-md active:scale-95"
          >
            Apply for Buyer Account
          </Link>
          <a
            href="https://wa.me/919601193420?text=Hello%20iQueen%20Lifestyle,%20I%20would%20like%20to%20discuss%20a%20wholesale%20order."
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto px-8 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs uppercase tracking-widest rounded transition flex items-center justify-center gap-2 shadow-sm"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Chat on WhatsApp</span>
          </a>
        </div>
      </section>
      </div>
    </>
  );
}
