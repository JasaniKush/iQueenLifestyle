import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';
import { dataStore } from '@/lib/data-store';
import { JsonLd } from '@/components/seo/JsonLd';
import {
  buildBreadcrumbSchema,
  buildCollectionPageSchema,
  buildMetadata,
  buildProductAltText,
} from '@/lib/seo';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const collection = await dataStore.getCollectionBySlug(params.slug);
  if (!collection) {
    return buildMetadata({
      title: 'Collection Not Found',
      description: 'The requested wholesale collection could not be found.',
      path: `/collections/${params.slug}`,
      noIndex: true,
    });
  }

  return buildMetadata({
    title: `${collection.title} — Wholesale Western Wear Collection`,
    description: collection.description,
    path: `/collections/${collection.slug}`,
    ogImage: collection.cover_image_url || '/og-logo.png',
  });
}

export default async function SingleCollectionPage({
  params,
}: {
  params: { slug: string };
}) {
  const collection = await dataStore.getCollectionBySlug(params.slug);
  if (!collection) {
    notFound();
  }

  const publishedProducts = await dataStore.getProducts({ status: 'published' });
  const products = publishedProducts.slice(0, 4);

  return (
    <>
      <JsonLd
        data={[
          buildCollectionPageSchema(collection, products),
          buildBreadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Collections', path: '/collections' },
            { name: collection.title, path: `/collections/${collection.slug}` },
          ]),
        ]}
      />
      <div className="space-y-12 pb-20">
      {/* Header */}
      <section className="relative min-h-[45vh] flex items-end bg-charcoal-950 text-white overflow-hidden pb-12">
        <div className="absolute inset-0 z-0">
          <Image
            src={collection.cover_image_url}
            alt={collection.title}
            fill
            className="object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950 via-charcoal-950/60 to-transparent" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full space-y-3">
          <Link
            href="/collections"
            className="inline-flex items-center gap-1 text-xs text-gold-300 hover:text-white transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Collections
          </Link>
          <div className="text-[10px] font-bold tracking-widest3 text-gold-400 uppercase font-mono">
            Season: {collection.season_year}
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold">
            {collection.title}
          </h1>
          <p className="max-w-2xl text-xs sm:text-sm text-charcoal-300 leading-relaxed">
            {collection.description}
          </p>
        </div>
      </section>

      {/* Products Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex items-center justify-between border-b border-charcoal-200 pb-4">
          <h2 className="font-serif text-2xl font-bold text-charcoal-900">
            Garments in this Lookbook ({products.length})
          </h2>
          <div className="text-xs text-charcoal-500">
            Export standard wholesale grading
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((prod) => (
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
                    className="object-contain p-1 group-hover:scale-105 transition duration-500"
                  />
                )}
                <div className="absolute top-3 left-3 bg-charcoal-900/80 text-gold-300 font-mono text-[10px] font-bold px-2 py-0.5 rounded">
                  {prod.sku}
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-gold-700 font-semibold">
                    {prod.category}
                  </span>
                  <h3 className="font-serif text-base font-bold text-charcoal-900 group-hover:text-gold-700 transition">
                    {prod.title}
                  </h3>
                  <p className="text-xs text-charcoal-500 line-clamp-2 mt-1">
                    {prod.fabric}
                  </p>
                </div>

                <div className="pt-2 border-t border-charcoal-100 flex items-center justify-between">
                  <span className="text-[11px] text-charcoal-600 font-medium">
                    Cart MOQ: 100 pcs
                  </span>
                  <Link
                    href={`/catalogue/${prod.id}`}
                    className="text-xs font-semibold px-3 py-1.5 bg-charcoal-900 text-white group-hover:bg-gold-600 rounded transition flex items-center gap-1"
                  >
                    <span>Specs</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      </div>
    </>
  );
}
