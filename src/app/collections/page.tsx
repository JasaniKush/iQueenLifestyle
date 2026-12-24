import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { dataStore } from '@/lib/data-store';
import { JsonLd } from '@/components/seo/JsonLd';
import { buildBreadcrumbSchema, buildCollectionsIndexSchema, buildMetadata } from '@/lib/seo';
import { ArrowRight } from 'lucide-react';

export const dynamic = 'force-dynamic';

export const metadata = buildMetadata({
  title: "Women's Western Wear Wholesale Collections",
  description:
    "Explore curated wholesale women's Western wear collections from iQueen Lifestyle — evening dresses, linen co-ord sets, tailored blazers, and resortwear manufactured in India.",
  path: '/collections',
});

export default async function CollectionsPage() {
  const collections = (await dataStore.getCollections()).filter((c) => c.is_published !== false);

  return (
    <>
      <JsonLd
        data={[
          buildCollectionsIndexSchema(collections),
          buildBreadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Collections', path: '/collections' },
          ]),
        ]}
      />
      <div className="space-y-10 sm:space-y-16 pb-12 sm:pb-20">
      {/* Header */}
      <section className="bg-charcoal-950 text-white py-10 sm:py-16 border-b border-charcoal-800 text-center space-y-3 px-4">
        <span className="text-[10px] font-bold tracking-widest3 uppercase text-gold-400">
          International Lookbooks
        </span>
        <h1 className="font-serif text-3xl sm:text-5xl font-bold">
          Curated Wholesale Collections
        </h1>
        <p className="max-w-xl mx-auto text-xs sm:text-sm text-charcoal-300 font-light">
          Explore seasonal lookbooks designed for international boutique distribution, departmental buying teams, and global online labels.
        </p>
      </section>

      {/* Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-8">
          {collections.map((col) => (
            <div
              key={col.id}
              className="group bg-white rounded-xl overflow-hidden border border-charcoal-200 hover:border-gold-400 hover:shadow-luxury transition duration-300 flex flex-col"
            >
              <div className="relative h-56 sm:h-80 md:h-96 bg-charcoal-100 overflow-hidden">
                <Image
                  src={col.cover_image_url}
                  alt={col.title}
                  fill
                  className="object-cover group-hover:scale-105 transition duration-500"
                />
                <div className="absolute top-4 left-4 bg-charcoal-950/80 backdrop-blur-xs text-gold-300 text-xs font-mono font-semibold px-3 py-1 rounded">
                  Season: {col.season_year}
                </div>
                <div className="absolute bottom-4 left-4 right-4 bg-white/90 backdrop-blur-md p-4 rounded-lg shadow-sm">
                  <h2 className="font-serif text-2xl font-bold text-charcoal-900 group-hover:text-gold-700 transition">
                    {col.title}
                  </h2>
                  <p className="text-xs text-charcoal-600 mt-1 line-clamp-2">
                    {col.description}
                  </p>
                </div>
              </div>

              <div className="p-5 bg-champagne-50/30 border-t border-charcoal-100 flex items-center justify-between">
                <span className="text-xs font-semibold text-charcoal-700">
                  {col.products_count || 4} Featured Western Styles
                </span>
                <Link
                  href={`/collections/${col.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2 bg-charcoal-900 group-hover:bg-gold-600 text-white rounded transition"
                >
                  <span>Explore Lookbook</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
      </div>
    </>
  );
}
