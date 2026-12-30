import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { dataStore } from '@/lib/data-store';
import { JsonLd } from '@/components/seo/JsonLd';
import {
  SITE_URL,
  buildBreadcrumbSchema,
  buildMetadata,
  buildProductAltText,
} from '@/lib/seo';
import { formatWholesalePrice } from '@/lib/price-utils';
import { ArrowLeft, ArrowRight, Layers } from 'lucide-react';

export const dynamic = 'force-dynamic';

const CATEGORY_SEO_META: Record<string, { metaDesc: string; introHeading: string; introBody: string }> = {
  dresses: {
    metaDesc:
      "Source wholesale women's Western dresses directly from iQueen Lifestyle in Surat, India. Evening, midi, and resort dresses with 100-piece combined cart MOQ.",
    introHeading: "Wholesale Women's Dresses Manufactured in Surat, India",
    introBody:
      "Our dresses line spans structured eveningwear, satin midi silhouettes, and tiered resort dresses crafted for international boutiques and multi-brand retailers.",
  },
  'co-ord-sets': {
    metaDesc:
      "Wholesale women's co-ord sets manufacturer in India. Matching linen, crepe, and tailored blazer-trouser sets with a 100-piece combined cart MOQ.",
    introHeading: "Wholesale Co-ord Sets & Matching Separates for Boutiques",
    introBody:
      "Coordinated two-piece and three-piece sets engineered for high retail sell-through—combining breathable linen blends, textured crepe, and tailored suiting.",
  },
  tops: {
    metaDesc:
      "Wholesale women's tops supplier from India. Satin blouses, organza peplum tops, and everyday Western tops with 100-piece combined cart MOQ.",
    introHeading: "Wholesale Women's Tops & Blouses Direct from Factory",
    introBody:
      "From fluid organza statement blouses to versatile daywear tops, each style is graded for consistent international boutique fit and export-ready finishing.",
  },
  shirts: {
    metaDesc:
      "Wholesale women's Western shirts manufacturer in Surat, India. Crisp poplin, satin, and tailored button-downs with 100-piece combined cart MOQ.",
    introHeading: "Tailored Wholesale Women's Shirts for Global Retailers",
    introBody:
      "Precision-stitched button-downs, relaxed resort shirts, and executive silhouettes built for contemporary womenswear floors and private-label assortments.",
  },
  jumpsuits: {
    metaDesc:
      "Wholesale women's jumpsuits manufacturer & exporter from India. Tailored crepe and day-to-evening jumpsuits with 100-piece combined cart MOQ.",
    introHeading: "Wholesale Women's Jumpsuits for Day-to-Evening Retail",
    introBody:
      "Belted wide-leg jumpsuits and structured one-piece silhouettes designed for effortless boutique merchandising across UK, EU, US, UAE, and APAC markets.",
  },
  outerwear: {
    metaDesc:
      "Wholesale women's blazers and outerwear manufacturer in India. Tailored wool-blend blazers and structured jackets with 100-piece combined cart MOQ.",
    introHeading: "Tailored Wholesale Blazers & Women's Outerwear",
    introBody:
      "Double-breasted blazers and structured layering pieces crafted with clean lapel construction and export-grade lining for autumn, winter, and corporate edits.",
  },
  'skirts-trousers': {
    metaDesc:
      "Wholesale women's skirts and wide-leg trousers supplier from Surat, India. Export-graded Western bottoms with 100-piece combined cart MOQ.",
    introHeading: "Wholesale Women's Skirts & Tailored Trousers",
    introBody:
      "High-waisted wide-leg trousers and contemporary skirts tailored to pair seamlessly with our blouses, tops, and blazers in a single 100-piece combined order.",
  },
};

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const categories = await dataStore.getCategories({
    activeOnly: true,
    includeCounts: false,
  });
  const category = categories.find((c) => c.slug === params.slug);

  if (!category) {
    return buildMetadata({
      title: 'Category Not Found',
      description: 'Browse our wholesale women’s Western wear catalogue.',
      path: `/catalogue/category/${params.slug}`,
      noIndex: true,
    });
  }

  const richMeta = CATEGORY_SEO_META[category.slug];
  const baseDesc = category.description?.trim() || '';
  const finalDesc =
    baseDesc.length >= 120
      ? baseDesc
      : richMeta?.metaDesc ||
        `Source wholesale women's ${category.name.toLowerCase()} directly from iQueen Lifestyle in Surat, India. Combined 100-piece cart MOQ with global FOB/CIF export.`;

  return buildMetadata({
    title: `Wholesale ${category.name} Manufacturer & Supplier India`,
    description: finalDesc,
    path: `/catalogue/category/${category.slug}`,
    keywords: [
      `wholesale ${category.name.toLowerCase()} India`,
      `${category.name.toLowerCase()} manufacturer Surat`,
      `women's ${category.name.toLowerCase()} wholesale supplier`,
      `bulk ${category.name.toLowerCase()} for boutiques`,
    ],
  });
}

export default async function CategoryHubPage({
  params,
}: {
  params: { slug: string };
}) {
  const categories = await dataStore.getCategories({
    activeOnly: true,
    includeCounts: false,
  });
  const category = categories.find((c) => c.slug === params.slug);

  if (!category) {
    notFound();
  }

  const rawProducts = await dataStore.getProducts({
    status: 'published',
    category: category.name,
  });

  const publicProducts = rawProducts.map((p) => ({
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

  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `Wholesale ${category.name} — iQueen Lifestyle`,
    description:
      category.description ||
      `Wholesale ${category.name} manufactured and exported by iQueen Lifestyle from Surat, India.`,
    url: `${SITE_URL}/catalogue/category/${category.slug}`,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: publicProducts.length,
      itemListElement: publicProducts.slice(0, 24).map((prod, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        url: `${SITE_URL}/catalogue/${prod.id}`,
        name: prod.title,
      })),
    },
  };

  return (
    <>
      <JsonLd
        data={[
          collectionSchema,
          buildBreadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Wholesale Catalogue', path: '/catalogue' },
            { name: category.name, path: `/catalogue/category/${category.slug}` },
          ]),
        ]}
      />

      <div className="space-y-10 sm:space-y-14 pb-16 sm:pb-24">
        {/* Header */}
        <section className="bg-charcoal-950 text-white py-10 sm:py-16 border-b border-charcoal-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
            <Link
              href="/catalogue"
              className="inline-flex items-center gap-1.5 text-xs text-charcoal-400 hover:text-gold-400 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Wholesale Garments</span>
            </Link>

            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-2 max-w-3xl">
                <div className="text-[10px] font-bold tracking-widest3 uppercase text-gold-400">
                  Direct Surat Manufacturer &bull; Wholesale Category
                </div>
                <h1 className="font-serif text-3xl sm:text-5xl font-bold">
                  Wholesale {category.name}
                </h1>
                <p className="text-xs sm:text-sm text-charcoal-300 font-light leading-relaxed">
                  {category.description ||
                    `Explore wholesale ${category.name.toLowerCase()} manufactured in Surat, Gujarat, India. Mix and match styles across our catalogue to meet our 100-piece combined cart MOQ under FOB, CIF, or EXW export terms.`}
                </p>
              </div>

              <Link
                href={`/catalogue?category=${encodeURIComponent(category.name)}`}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-gold-500 hover:bg-gold-600 text-charcoal-950 text-xs font-semibold uppercase tracking-wider rounded transition shrink-0 self-start md:self-auto"
              >
                <span>Filter in Interactive Catalogue</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Cross-Category Internal Links */}
            <div className="pt-3 flex flex-wrap items-center gap-2">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/catalogue/category/${cat.slug}`}
                  className={`text-xs px-3.5 py-1.5 rounded-full font-medium transition ${
                    cat.id === category.id
                      ? 'bg-gold-500 text-charcoal-950 font-semibold'
                      : 'bg-charcoal-900 text-charcoal-200 border border-charcoal-700 hover:border-gold-400 hover:text-gold-300'
                  }`}
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Products Grid */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {publicProducts.length === 0 ? (
            <div className="py-16 text-center bg-white rounded-xl border border-charcoal-200 space-y-3">
              <Layers className="w-10 h-10 text-charcoal-400 mx-auto" />
              <h2 className="font-serif text-xl font-bold text-charcoal-800">
                New {category.name} styles updating soon
              </h2>
              <p className="text-xs text-charcoal-500 max-w-md mx-auto">
                Contact our export merchandising desk on WhatsApp (+91 96011 93420) or browse our full wholesale catalogue.
              </p>
              <Link
                href="/catalogue"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-charcoal-900 text-white text-xs font-semibold uppercase tracking-wider rounded hover:bg-gold-600 transition"
              >
                <span>Browse All Styles</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6 lg:gap-8">
              {publicProducts.map((prod) => {
                const img =
                  prod.images?.find((i) => i.is_primary)?.image_url ||
                  prod.images?.[0]?.image_url;
                const priceDisplay = prod.show_price
                  ? formatWholesalePrice(prod.wholesale_price, prod.price_currency)
                  : null;

                return (
                  <Link
                    key={prod.id}
                    href={`/catalogue/${prod.id}`}
                    className="group bg-white rounded-lg border border-charcoal-200 overflow-hidden shadow-card hover:shadow-luxury transition flex flex-col justify-between"
                  >
                    <div>
                      <div className="aspect-[3/4] relative bg-charcoal-50 overflow-hidden">
                        {img ? (
                          <Image
                            src={img}
                            alt={buildProductAltText(prod)}
                            fill
                            className="object-contain p-1.5 sm:p-2 group-hover:scale-105 transition duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-charcoal-300 text-xs">
                            No Image
                          </div>
                        )}
                        <div className="absolute top-2.5 left-2.5 bg-charcoal-900/80 text-white font-mono text-[10px] px-2 py-0.5 rounded">
                          {prod.sku}
                        </div>
                      </div>

                      <div className="p-3.5 sm:p-5 space-y-1.5">
                        <div className="text-[10px] uppercase tracking-wider font-bold text-gold-700">
                          {prod.category}
                        </div>
                        <h3 className="font-serif text-sm sm:text-lg font-bold text-charcoal-900 line-clamp-1 group-hover:text-gold-700 transition">
                          {prod.title}
                        </h3>
                        {prod.fabric && (
                          <p className="text-[11px] sm:text-xs text-charcoal-600 line-clamp-1">
                            Fabric: {prod.fabric}
                          </p>
                        )}
                        {priceDisplay && (
                          <p className="text-xs sm:text-sm font-mono font-bold text-charcoal-900">
                            {priceDisplay}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="px-3.5 sm:px-5 py-3 bg-champagne-50/40 border-t border-charcoal-100 flex items-center justify-between text-[11px] font-semibold text-charcoal-800">
                      <span>Cart MOQ: 100 pcs (Mix styles)</span>
                      <span className="inline-flex items-center gap-1 text-gold-700 group-hover:translate-x-0.5 transition">
                        View &amp; Order <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}

          {/* Wholesale B2B Context Footer */}
          <div className="p-6 sm:p-8 rounded-xl bg-champagne-50/50 border border-charcoal-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1 max-w-2xl">
              <h2 className="font-serif text-xl font-bold text-charcoal-900">
                {CATEGORY_SEO_META[category.slug]?.introHeading ||
                  `Sourcing Wholesale ${category.name} for Your Boutique or Retail Brand?`}
              </h2>
              <p className="text-xs text-charcoal-600 leading-relaxed">
                {CATEGORY_SEO_META[category.slug]?.introBody ||
                  `Combine ${category.name.toLowerCase()} with any other iQueen Lifestyle styles in one cart to meet the 100-piece combined MOQ, or request private-label manufacturing from our Surat facility.`}
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 shrink-0">
              <Link
                href="/womens-western-wear-manufacturer-india"
                className="px-4 py-2 bg-white border border-charcoal-300 text-charcoal-900 text-xs font-semibold rounded hover:border-gold-500 transition"
              >
                Manufacturing Details
              </Link>
              <Link
                href="/register"
                className="px-4 py-2 bg-charcoal-900 text-white text-xs font-semibold rounded hover:bg-gold-600 transition"
              >
                Wholesale Buyer Access
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
