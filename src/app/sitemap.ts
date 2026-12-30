import { MetadataRoute } from 'next';
import { dataStore } from '@/lib/data-store';

export const dynamic = 'force-dynamic';

const STATIC_LAST_MODIFIED = new Date('2026-12-24T00:00:00.000Z');

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://iqueenlifestyle.com';
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}`, lastModified: STATIC_LAST_MODIFIED, changeFrequency: 'daily', priority: 1.0 },
    { url: `${baseUrl}/catalogue`, lastModified: STATIC_LAST_MODIFIED, changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/collections`, lastModified: STATIC_LAST_MODIFIED, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/womens-western-wear-manufacturer-india`, lastModified: STATIC_LAST_MODIFIED, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${baseUrl}/womens-clothing-wholesale-supplier`, lastModified: STATIC_LAST_MODIFIED, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${baseUrl}/womens-apparel-exporter-india`, lastModified: STATIC_LAST_MODIFIED, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${baseUrl}/wholesale-clothing-for-boutiques`, lastModified: STATIC_LAST_MODIFIED, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${baseUrl}/uk/womens-clothing-wholesale`, lastModified: STATIC_LAST_MODIFIED, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${baseUrl}/uae/womens-clothing-wholesale`, lastModified: STATIC_LAST_MODIFIED, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${baseUrl}/de/damenmode-grosshandel`, lastModified: STATIC_LAST_MODIFIED, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${baseUrl}/au/womens-clothing-wholesale`, lastModified: STATIC_LAST_MODIFIED, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${baseUrl}/ca/womens-clothing-wholesale`, lastModified: STATIC_LAST_MODIFIED, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${baseUrl}/us/womens-clothing-wholesale`, lastModified: STATIC_LAST_MODIFIED, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${baseUrl}/manufacturing`, lastModified: STATIC_LAST_MODIFIED, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${baseUrl}/wholesale-moq`, lastModified: STATIC_LAST_MODIFIED, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${baseUrl}/how-to-order`, lastModified: STATIC_LAST_MODIFIED, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${baseUrl}/faq`, lastModified: STATIC_LAST_MODIFIED, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${baseUrl}/about`, lastModified: STATIC_LAST_MODIFIED, changeFrequency: 'monthly', priority: 0.75 },
    { url: `${baseUrl}/contact`, lastModified: STATIC_LAST_MODIFIED, changeFrequency: 'monthly', priority: 0.75 },
    { url: `${baseUrl}/privacy-policy`, lastModified: STATIC_LAST_MODIFIED, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${baseUrl}/terms-and-conditions`, lastModified: STATIC_LAST_MODIFIED, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${baseUrl}/shipping-policy`, lastModified: STATIC_LAST_MODIFIED, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${baseUrl}/refund-policy`, lastModified: STATIC_LAST_MODIFIED, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${baseUrl}/cookie-policy`, lastModified: STATIC_LAST_MODIFIED, changeFrequency: 'yearly', priority: 0.3 },
  ];

  const dynamicEntries: MetadataRoute.Sitemap = [];

  try {
    const [categories, collections, products] = await Promise.all([
      dataStore.getCategories({ activeOnly: true, includeCounts: false }),
      dataStore.getCollections(),
      dataStore.getProducts({ status: 'published' }),
    ]);

    for (const cat of categories) {
      if (cat.is_active && cat.slug) {
        dynamicEntries.push({
          url: `${baseUrl}/catalogue/category/${cat.slug}`,
          lastModified: cat.updated_at ? new Date(cat.updated_at) : now,
          changeFrequency: 'weekly',
          priority: 0.85,
        });
      }
    }

    for (const col of collections) {
      if (col.is_published !== false && col.slug) {
        dynamicEntries.push({
          url: `${baseUrl}/collections/${col.slug}`,
          lastModified: col.created_at ? new Date(col.created_at) : now,
          changeFrequency: 'weekly',
          priority: 0.8,
        });
      }
    }

    for (const prod of products) {
      if (prod.status === 'published' && prod.id) {
        dynamicEntries.push({
          url: `${baseUrl}/catalogue/${prod.id}`,
          lastModified: prod.updated_at ? new Date(prod.updated_at) : now,
          changeFrequency: 'weekly',
          priority: 0.8,
        });
      }
    }
  } catch {
    // Graceful fallback to static public entries when data backend is unreachable during static checks
  }

  return [...staticRoutes, ...dynamicEntries];
}
