import React, { Suspense } from 'react';
import { dataStore } from '@/lib/data-store';
import { CatalogueClient } from '@/components/catalogue/CatalogueClient';
import { JsonLd } from '@/components/seo/JsonLd';
import { buildBreadcrumbSchema, buildCatalogueIndexSchema, buildMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata = buildMetadata({
  title: "Women's Western Wear Wholesale Catalogue",
  description:
    "Browse iQueen Lifestyle's wholesale women's Western wear catalogue: dresses, co-ord sets, tops, jumpsuits, and outerwear with a 100-piece combined cart MOQ.",
  path: '/catalogue',
});

export default async function CataloguePage() {
  const [published, activeCats] = await Promise.all([
    dataStore.getProducts({ status: 'published' }),
    dataStore.getCategories({ activeOnly: true, includeCounts: false }),
  ]);

  const publicProducts = published.map((p) => ({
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
    <>
      <JsonLd
        data={[
          buildCatalogueIndexSchema(publicProducts),
          buildBreadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Wholesale Catalogue', path: '/catalogue' },
          ]),
        ]}
      />
      <Suspense fallback={null}>
        <CatalogueClient
          initialProducts={publicProducts}
          initialCategories={activeCats.map((c) => c.name)}
        />
      </Suspense>
    </>
  );
}
