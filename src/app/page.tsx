import React from 'react';
import { unstable_noStore as noStore } from 'next/cache';
import Link from 'next/link';
import Image from 'next/image';
import { dataStore } from '@/lib/data-store';
import { HeroSlider } from '@/components/home/HeroSlider';
import { buildMetadata, buildProductAltText } from '@/lib/seo';
import { formatWholesalePrice } from '@/lib/price-utils';
import {
  ArrowRight,
  Award,
  Globe,
  Layers,
  ShieldCheck,
  Sparkles,
  MessageSquare,
} from 'lucide-react';

export const dynamic = 'force-dynamic';

export const metadata = buildMetadata({
  title: "iQueen Lifestyle | Women's Western Wear Manufacturer & Exporter",
  description:
    "Women's Western Wear manufacturer and wholesale exporter from Surat, India. Mix styles with a 100-piece combined cart MOQ for global boutiques & retailers.",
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
  noStore();
  const [publishedProducts, allCollections, activeCategories, heroConfig] = await Promise.all([
    dataStore.getProducts({ status: 'published' }),
    dataStore.getCollections(),
    dataStore.getCategories({ activeOnly: true, includeCounts: false }),
    dataStore.getHeroSliderConfig({ activeOnly: true }),
  ]);

  const publishedCollections = allCollections.filter((c) => c.is_published !== false);

  // Respect public visibility rules: strip buyer-restricted measurements & disabled prices
  const latestProducts = publishedProducts.slice(0, 5).map((p) => ({
    ...p,
    bust_measurements: undefined,
    waist_measurements: undefined,
    hip_measurements: undefined,
    ...(p.show_price
      ? {}
      : {
        show_price: false,
        wholesale_price: undefined,
        price_currency: undefined,
      }),
  }));

  return (
    <div className="overflow-x-hidden">
        {/* SECTION 1 — FULL-SCREEN HERO SLIDER */}
        <HeroSlider
          slides={heroConfig.slides}
          autoplayIntervalSeconds={heroConfig.settings.autoplay_interval_seconds}
        />

        {/* SECTION 2 — LATEST ARRIVALS / FEATURED PRODUCTS (PRODUCTS FIRST) */}
        <section
          id="latest-arrivals"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-8 sm:space-y-10"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold tracking-widest3 text-[#84652A] uppercase">
                New Season Wholesale Drop
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#111111]">
                Latest Arrivals
              </h2>
              <p className="text-xs sm:text-sm text-charcoal-600 max-w-xl">
                Discover our newest collection of contemporary western wear.
              </p>
            </div>

            <Link
              href="/catalogue"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#111111] hover:text-[#84652A] border-b border-[#C5A059] pb-1 transition self-start sm:self-auto"
            >
              <span>Explore Wholesale Catalogue</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#C5A059]" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-5">
            {latestProducts.map((prod) => {
              const imgUrl =
                prod.images?.find((i) => i.is_primary)?.image_url ||
                prod.images?.[0]?.image_url;
              const priceDisplay = prod.show_price
                ? formatWholesalePrice(prod.wholesale_price, prod.price_currency)
                : null;

              return (
                <Link
                  key={prod.id}
                  href={`/catalogue/${prod.id}`}
                  className="group bg-white rounded-lg border border-charcoal-200/80 overflow-hidden hover:border-[#C5A059] hover:shadow-luxury transition duration-300 flex flex-col"
                >
                  <div className="relative aspect-[3/4] w-full bg-champagne-50/40 overflow-hidden">
                    {imgUrl ? (
                      <Image
                        src={imgUrl}
                        alt={buildProductAltText(prod)}
                        fill
                        loading="lazy"
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                        className="object-contain p-1.5 group-hover:scale-105 transition duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-charcoal-300 text-xs">
                        No Image
                      </div>
                    )}
                    <div className="absolute top-2 left-2 bg-[#111111]/80 backdrop-blur-xs text-[#DBC187] font-mono text-[9px] font-bold px-1.5 py-0.5 rounded">
                      {prod.sku}
                    </div>
                    <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-xs text-[#111111] text-[9px] font-semibold px-1.5 py-0.5 rounded uppercase tracking-wider">
                      {prod.category}
                    </div>
                  </div>

                  <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between space-y-2.5">
                    <div className="space-y-1">
                      <h3 className="font-serif text-sm sm:text-base font-bold text-[#111111] group-hover:text-[#84652A] transition line-clamp-1">
                        {prod.title}
                      </h3>
                      {prod.fabric && (
                        <p className="text-[11px] text-charcoal-600 line-clamp-1">
                          {prod.fabric}
                        </p>
                      )}
                      {priceDisplay && (
                        <p className="text-xs font-mono font-bold text-[#111111]">
                          {priceDisplay}
                        </p>
                      )}
                    </div>

                    <div className="pt-2 border-t border-charcoal-100 flex items-center justify-between gap-2 text-[10px] sm:text-[11px]">
                      <span className="text-[#84652A] font-medium">
                        Cart MOQ: 100 pcs
                      </span>
                      <span className="font-semibold text-[#111111] group-hover:text-[#C5A059] inline-flex items-center gap-1 transition">
                        <span>View</span>
                        <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* SECTION 3 — SHOP BY COLLECTION */}
        <section className="bg-champagne-50/50 py-14 sm:py-20 border-y border-gold-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold tracking-widest3 text-[#84652A] uppercase">
                  Curated Lookbooks
                </span>
                <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#111111]">
                  Shop by Collection
                </h2>
                <p className="text-xs sm:text-sm text-charcoal-600 max-w-xl">
                  Find your perfect style from our curated collections.
                </p>
              </div>

              <Link
                href="/collections"
                className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#111111] hover:text-[#84652A] transition self-start sm:self-auto"
              >
                <span>View All Collections</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#C5A059]" />
              </Link>
            </div>

            {/* Mobile horizontal scroll strip + Tablet/Desktop 4-col grid */}
            <div className="flex sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 overflow-x-auto sm:overflow-visible snap-x snap-mandatory pb-2 sm:pb-0 -mx-4 px-4 sm:mx-0 sm:px-0">
              {publishedCollections.map((col) => (
                <Link
                  key={col.id}
                  href={`/collections/${col.slug}`}
                  className="group relative shrink-0 w-[72vw] sm:w-auto snap-start rounded-xl overflow-hidden border border-charcoal-200/80 hover:border-[#C5A059] hover:shadow-luxury-hover transition duration-300 bg-[#111111]"
                >
                  <div className="relative aspect-[3/4] w-full overflow-hidden">
                    <Image
                      src={col.cover_image_url}
                      alt={`${col.title} — Wholesale Women's Western Wear Collection by iQueen Lifestyle`}
                      fill
                      loading="lazy"
                      sizes="(max-width: 640px) 72vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover group-hover:scale-105 transition duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A]/90 via-[#0A0A0A]/25 to-transparent" />

                    {col.season_year && (
                      <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-xs text-[10px] font-semibold tracking-wider px-2 py-0.5 rounded text-[#111111]">
                        {col.season_year}
                      </div>
                    )}

                    <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 space-y-1.5 text-white">
                      <h3 className="font-serif text-lg sm:text-xl font-bold leading-snug group-hover:text-[#DBC187] transition">
                        {col.title}
                      </h3>
                      <div className="text-[11px] font-semibold text-[#C5A059] uppercase tracking-wider inline-flex items-center gap-1.5">
                        <span>Explore Collection</span>
                        <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition" />
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {activeCategories.length > 0 && (
              <div className="pt-1 flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-charcoal-600 mr-1">
                  Browse Categories:
                </span>
                {activeCategories.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/catalogue/category/${cat.slug}`}
                    className="text-xs px-3.5 py-1.5 rounded-full bg-white border border-charcoal-200 text-[#111111] hover:border-[#C5A059] hover:text-[#84652A] transition font-medium"
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* SECTION 4 — BRAND BENEFITS */}
        <section className="bg-[#0A0A0A] text-white py-12 sm:py-16 border-b border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
              <div className="flex items-start gap-4 p-4 rounded-xl bg-white/[0.03] border border-white/10">
                <div className="w-10 h-10 rounded-full bg-[#C5A059]/15 border border-[#C5A059]/30 flex items-center justify-center shrink-0">
                  <Sparkles className="w-5 h-5 text-[#C5A059]" strokeWidth={1.75} />
                </div>
                <div className="space-y-1">
                  <h3 className="font-serif text-base font-bold text-white">
                    Premium Quality Craftsmanship
                  </h3>
                  <p className="text-xs text-white/70 leading-relaxed">
                    Multi-stage AQL 2.5 inspection across fabrics, pattern grading, and garment finishing.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 rounded-xl bg-white/[0.03] border border-white/10">
                <div className="w-10 h-10 rounded-full bg-[#C5A059]/15 border border-[#C5A059]/30 flex items-center justify-center shrink-0">
                  <Globe className="w-5 h-5 text-[#C5A059]" strokeWidth={1.75} />
                </div>
                <div className="space-y-1">
                  <h3 className="font-serif text-base font-bold text-white">
                    Global Export
                  </h3>
                  <p className="text-xs text-white/70 leading-relaxed">
                    Worldwide FOB, CIF, and EXW shipping directly from Surat, Gujarat, India.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 rounded-xl bg-white/[0.03] border border-white/10">
                <div className="w-10 h-10 rounded-full bg-[#C5A059]/15 border border-[#C5A059]/30 flex items-center justify-center shrink-0">
                  <Layers className="w-5 h-5 text-[#C5A059]" strokeWidth={1.75} />
                </div>
                <div className="space-y-1">
                  <h3 className="font-serif text-base font-bold text-white">
                    Wholesale Supply
                  </h3>
                  <p className="text-xs text-white/70 leading-relaxed">
                    100-piece combined cart MOQ allowing boutiques to mix styles across collections.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 rounded-xl bg-white/[0.03] border border-white/10">
                <div className="w-10 h-10 rounded-full bg-[#C5A059]/15 border border-[#C5A059]/30 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5 text-[#C5A059]" strokeWidth={1.75} />
                </div>
                <div className="space-y-1">
                  <h3 className="font-serif text-base font-bold text-white">
                    Trusted Fashion Partner
                  </h3>
                  <p className="text-xs text-white/70 leading-relaxed">
                    SEDEX SMETA 4-Pillar ethical compliance and dedicated wholesale merchandising support.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 5 — ABOUT iQUEEN LIFESTYLE (SPLIT LAYOUT) */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-4 sm:space-y-5">
              <span className="text-[10px] font-bold tracking-widest3 text-[#84652A] uppercase">
                Surat, India &bull; Direct Factory
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#111111] leading-tight">
                About iQueen Lifestyle
              </h2>
              <p className="text-xs sm:text-sm text-charcoal-600 leading-relaxed">
                Headquartered in Surat, Gujarat, iQueen Lifestyle is a women&apos;s Western wear manufacturer, wholesale supplier, and international apparel exporter serving global boutiques, fashion retailers, and private labels.
              </p>
              <p className="text-xs sm:text-sm text-charcoal-600 leading-relaxed">
                From structured blazers and tailored co-ord sets to evening dresses and resort separates, our lines combine contemporary Western silhouettes with dependable export execution for buyers across the UK, USA, UAE, Germany, Australia, Canada, and global markets.
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#111111] hover:bg-[#C5A059] text-white hover:text-[#0A0A0A] text-xs font-semibold uppercase tracking-widest rounded-full transition"
                >
                  <span>About iQueen Lifestyle</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href="/womens-apparel-exporter-india"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#84652A] hover:text-[#111111] border-b border-[#C5A059] pb-0.5 transition"
                >
                  <span>International Export Solutions</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-72 sm:h-96 lg:h-[440px] rounded-xl overflow-hidden shadow-luxury border border-charcoal-200/70">
                <Image
                  src="https://images.unsplash.com/photo-1539109136881-3be0616acf4b?q=80&w=1000&auto=format&fit=crop"
                  alt="iQueen Lifestyle Women's Western Wear Tailoring"
                  fill
                  loading="lazy"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 6 — OUR MANUFACTURING */}
        <section className="relative bg-[#111111] text-white py-16 sm:py-24 overflow-hidden">
          <div className="absolute inset-0 z-0">
            <Image
              src="https://images.unsplash.com/photo-1558769132-cb1aea458c5e?q=80&w=1800&auto=format&fit=crop"
              alt="iQueen Lifestyle Garment Manufacturing Facility in Surat"
              fill
              loading="lazy"
              sizes="100vw"
              className="object-cover opacity-30"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0A0A0A]/90 via-[#111111]/75 to-[#0A0A0A]/55" />
          </div>

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl space-y-4 sm:space-y-5">
              <span className="text-[10px] font-bold tracking-widest3 text-[#C5A059] uppercase">
                Production &amp; Quality Control
              </span>
              <h2 className="font-serif text-3xl sm:text-5xl font-bold text-white">
                Our Manufacturing
              </h2>
              <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
                Our Surat facility integrates CAD pattern grading, dedicated counter-sample development, specialized stitching lines, and 4-stage AQL 2.5 quality assurance for consistent international fit and finishing.
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-4">
                <Link
                  href="/manufacturing"
                  className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#C5A059] hover:bg-[#84652A] text-[#0A0A0A] hover:text-white text-xs font-semibold uppercase tracking-widest rounded-full transition shadow-lg"
                >
                  <span>Manufacturing &amp; Quality</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/womens-western-wear-manufacturer-india"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#DBC187] hover:text-white border-b border-[#C5A059]/70 pb-1 transition"
                >
                  <span>Women&apos;s Western Wear Manufacturer</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 7 — TESTIMONIALS: Omitted cleanly when no verified buyer testimonials exist in database */}

        {/* SECTION 8 — WHOLESALE ENQUIRY CTA */}
        <section className="relative bg-[#0A0A0A] text-white py-16 sm:py-24 overflow-hidden border-t border-white/10">
          <div className="absolute inset-0 z-0">
            <Image
              src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=1800&auto=format&fit=crop"
              alt="Partner with iQueen Lifestyle Wholesale"
              fill
              loading="lazy"
              sizes="100vw"
              className="object-cover opacity-20"
            />
            <div className="absolute inset-0 bg-[#0A0A0A]/75" />
          </div>

          <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
            <span className="text-[10px] font-bold tracking-widest3 text-[#C5A059] uppercase">
              Wholesale &amp; Export Enquiries
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl font-bold text-white">
              Let&apos;s Grow Together
            </h2>
            <p className="max-w-xl mx-auto text-xs sm:text-sm text-white/80 leading-relaxed">
              Partner with iQueen Lifestyle for your fashion needs.
            </p>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
              <Link
                href="/contact"
                className="w-full sm:w-auto px-8 py-3.5 bg-[#C5A059] hover:bg-[#84652A] text-[#0A0A0A] hover:text-white font-semibold text-xs uppercase tracking-widest rounded-full transition shadow-lg inline-flex items-center justify-center gap-2"
              >
                <span>Contact Export Desk</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="https://wa.me/919601193420?text=Hello%20iQueen%20Lifestyle,%20I%20would%20like%20to%20discuss%20a%20wholesale%20order."
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto px-8 py-3.5 bg-white/10 hover:bg-white/20 text-white font-semibold text-xs uppercase tracking-widest rounded-full border border-white/25 transition inline-flex items-center justify-center gap-2"
              >
                <MessageSquare className="w-4 h-4 text-[#25D366]" />
                <span>Chat on WhatsApp</span>
              </a>
            </div>
          </div>
        </section>
      </div>
  );
}
