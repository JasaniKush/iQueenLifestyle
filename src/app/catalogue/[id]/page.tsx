import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { dataStore } from '@/lib/data-store';
import { ProductDetailClient } from '@/components/catalogue/ProductDetailClient';
import { JsonLd } from '@/components/seo/JsonLd';
import {
  buildBreadcrumbSchema,
  buildMetadata,
  buildProductSchema,
} from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> {
  const product = await dataStore.getProductById(params.id);

  if (!product || product.status === 'archived') {
    return buildMetadata({
      title: 'Product Not Found',
      description: 'The requested wholesale garment could not be found.',
      path: `/catalogue/${params.id}`,
      noIndex: true,
    });
  }

  const isPublic = product.status === 'published';
  const safeDescription = isPublic
    ? `${product.title} (SKU: ${product.sku}) — ${product.category} in ${product.fabric}. Available for wholesale bulk orders with 100-piece combined cart MOQ from iQueen Lifestyle.`
    : 'Draft wholesale style awaiting review.';

  return buildMetadata({
    title: isPublic
      ? `${product.title} (${product.sku}) — Wholesale ${product.category}`
      : 'Wholesale Style Preview',
    description: safeDescription,
    path: `/catalogue/${product.id}`,
    ogImage: isPublic ? product.images?.[0]?.image_url || '/og-logo.png' : '/og-logo.png',
    noIndex: !isPublic,
  });
}

export default async function ProductDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const product = await dataStore.getProductById(params.id);

  if (!product || product.status === 'archived') {
    notFound();
  }

  // Strip restricted internal measurements and disabled prices from SSR public output
  const publicSafeProduct = {
    ...product,
    bust_measurements: undefined,
    waist_measurements: undefined,
    hip_measurements: undefined,
    ...(product.show_price
      ? {}
      : {
          show_price: false,
          wholesale_price: undefined,
          price_currency: undefined,
        }),
  };

  const isPublished = product.status === 'published';

  return (
    <>
      {isPublished && (
        <JsonLd
          data={[
            buildProductSchema(publicSafeProduct),
            buildBreadcrumbSchema([
              { name: 'Home', path: '/' },
              { name: 'Wholesale Catalogue', path: '/catalogue' },
              { name: publicSafeProduct.title, path: `/catalogue/${publicSafeProduct.id}` },
            ]),
          ]}
        />
      )}
      <ProductDetailClient initialProduct={publicSafeProduct} />
    </>
  );
}
