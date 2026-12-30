import type { Metadata } from 'next';
import type { Collection, Product } from '@/types/database';

export const SITE_URL = 'https://iqueenlifestyle.com';

export const VERIFIED_BUSINESS = {
  name: 'iQueen Lifestyle',
  legalName: 'iQueen Lifestyle',
  tagline: 'Fashion Beyond Borders.',
  description:
    "Women's Western Wear manufacturer, wholesale supplier, and international apparel exporter based in Surat, Gujarat, India.",
  email: 'export@iqueenlifestyle.com',
  telephone: '+91-96011-93420',
  telephoneDisplay: '+91 96011 93420',
  whatsappNumber: '919601193420',
  address: {
    streetAddress: 'U- 22-23, Upper Floor, Kuberji World, Surat - Kadodara Rd, Saroli',
    addressLocality: 'Surat',
    addressRegion: 'Gujarat',
    postalCode: '395010',
    addressCountry: 'IN',
  },
  sameAs: [
    'https://www.instagram.com/iqueen_lifestyle_/',
    'https://www.facebook.com/share/1CUZkWNRPB/',
  ],
} as const;

export function buildCanonicalUrl(path: string): string {
  if (!path || path === '/') return SITE_URL;
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${SITE_URL}${clean}`;
}

interface BuildMetadataOptions {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  ogImage?: string;
  ogLocale?: string;
  languages?: Record<string, string>;
  noIndex?: boolean;
  absoluteTitle?: boolean;
}

export const COUNTRY_HREFLANG_ALTERNATES: Record<string, string> = {
  'en-GB': `${SITE_URL}/uk/womens-clothing-wholesale`,
  'en-AE': `${SITE_URL}/uae/womens-clothing-wholesale`,
  'de-DE': `${SITE_URL}/de/damenmode-grosshandel`,
  'en-AU': `${SITE_URL}/au/womens-clothing-wholesale`,
  'en-CA': `${SITE_URL}/ca/womens-clothing-wholesale`,
  'en-US': `${SITE_URL}/us/womens-clothing-wholesale`,
  'x-default': `${SITE_URL}/womens-apparel-exporter-india`,
};

export function buildMetadata({
  title,
  description,
  path,
  keywords,
  ogImage = '/og-logo.png',
  ogLocale = 'en_US',
  languages,
  noIndex = false,
  absoluteTitle = false,
}: BuildMetadataOptions): Metadata {
  const canonicalUrl = buildCanonicalUrl(path);
  const fullOgTitle = title.includes('iQueen Lifestyle')
    ? title
    : `${title} | iQueen Lifestyle`;

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    ...(keywords && keywords.length > 0 ? { keywords } : {}),
    alternates: {
      canonical: canonicalUrl,
      ...(languages ? { languages } : {}),
    },
    robots: noIndex
      ? {
          index: false,
          follow: false,
          googleBot: {
            index: false,
            follow: false,
          },
        }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            'max-video-preview': -1,
            'max-image-preview': 'large',
            'max-snippet': -1,
          },
        },
    openGraph: {
      type: 'website',
      locale: ogLocale,
      url: canonicalUrl,
      siteName: VERIFIED_BUSINESS.name,
      title: fullOgTitle,
      description,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: fullOgTitle,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullOgTitle,
      description,
      images: [ogImage],
    },
  };
}

export function buildOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: VERIFIED_BUSINESS.name,
    legalName: VERIFIED_BUSINESS.legalName,
    description: VERIFIED_BUSINESS.description,
    url: SITE_URL,
    logo: `${SITE_URL}/og-logo.png`,
    email: VERIFIED_BUSINESS.email,
    telephone: VERIFIED_BUSINESS.telephone,
    sameAs: [...VERIFIED_BUSINESS.sameAs],
    knowsAbout: [
      "Women's Western Wear Manufacturing",
      "Wholesale Women's Clothing",
      'International Apparel Export',
      'Private Label Garment Production',
    ],
    areaServed: 'Worldwide',
    address: {
      '@type': 'PostalAddress',
      streetAddress: VERIFIED_BUSINESS.address.streetAddress,
      addressLocality: VERIFIED_BUSINESS.address.addressLocality,
      addressRegion: VERIFIED_BUSINESS.address.addressRegion,
      postalCode: VERIFIED_BUSINESS.address.postalCode,
      addressCountry: VERIFIED_BUSINESS.address.addressCountry,
    },
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: 'wholesale sales',
        email: VERIFIED_BUSINESS.email,
        telephone: VERIFIED_BUSINESS.telephone,
        areaServed: 'Worldwide',
        availableLanguage: ['English', 'Hindi'],
      },
    ],
  };
}

export function buildWebSiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    name: VERIFIED_BUSINESS.name,
    alternateName: 'iQueen',
    url: `${SITE_URL}/`,
    inLanguage: 'en',
    publisher: {
      '@id': `${SITE_URL}/#organization`,
    },
  };
}

export function buildBreadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: buildCanonicalUrl(item.path),
    })),
  };
}

export function buildFaqPageSchema(faqs: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.a,
      },
    })),
  };
}

export function buildCollectionPageSchema(collection: Collection, products: Product[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: collection.title,
    description: collection.description,
    url: buildCanonicalUrl(`/collections/${collection.slug}`),
    isPartOf: {
      '@id': `${SITE_URL}/#website`,
    },
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: products.map((prod, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        url: buildCanonicalUrl(`/catalogue/${prod.id}`),
        name: prod.title,
      })),
    },
  };
}

export function buildCatalogueIndexSchema(products: Product[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: "Women's Western Wear Wholesale Catalogue — iQueen Lifestyle",
    description:
      "Browse iQueen Lifestyle's wholesale women's Western wear catalogue: dresses, co-ord sets, tops, jumpsuits, and outerwear with a 100-piece combined cart MOQ.",
    url: buildCanonicalUrl('/catalogue'),
    isPartOf: {
      '@id': `${SITE_URL}/#website`,
    },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: products.length,
      itemListElement: products.slice(0, 24).map((prod, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        url: buildCanonicalUrl(`/catalogue/${prod.id}`),
        name: prod.title,
      })),
    },
  };
}

export function buildCollectionsIndexSchema(collections: Collection[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: "Women's Western Wear Wholesale Collections — iQueen Lifestyle",
    description:
      "Explore curated wholesale women's Western wear collections from iQueen Lifestyle — evening dresses, linen co-ord sets, tailored blazers, and resortwear manufactured in India.",
    url: buildCanonicalUrl('/collections'),
    isPartOf: {
      '@id': `${SITE_URL}/#website`,
    },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: collections.length,
      itemListElement: collections.map((col, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        url: buildCanonicalUrl(`/collections/${col.slug}`),
        name: col.title,
      })),
    },
  };
}

export function buildProductSchema(product: Product) {
  const imageUrls = (product.images || [])
    .map((img) => img.image_url)
    .filter(Boolean)
    .map((u) => (u.startsWith('http') ? u : buildCanonicalUrl(u)));

  const colors = Array.from(
    new Set((product.variants || []).map((v) => v.color_name).filter(Boolean))
  );

  const schema: Record<string, any> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    sku: product.sku,
    category: product.category,
    description: product.description,
    material: product.fabric,
    url: buildCanonicalUrl(`/catalogue/${product.id}`),
    brand: {
      '@type': 'Brand',
      name: VERIFIED_BUSINESS.name,
    },
    manufacturer: {
      '@id': `${SITE_URL}/#organization`,
    },
  };

  if (imageUrls.length > 0) {
    schema.image = imageUrls;
  }

  if (colors.length > 0) {
    schema.color = colors.join(', ');
  }

  // Only include Offer price if admin explicitly enabled price visibility on this product and a valid numeric price exists
  if (product.show_price && product.wholesale_price) {
    const numericMatch = String(product.wholesale_price).replace(/,/g, '').match(/\d+(\.\d+)?/);
    if (numericMatch) {
      schema.offers = {
        '@type': 'Offer',
        url: buildCanonicalUrl(`/catalogue/${product.id}`),
        priceCurrency: (product.price_currency || 'INR').toUpperCase(),
        price: numericMatch[0],
        availability: 'https://schema.org/InStock',
        seller: {
          '@id': `${SITE_URL}/#organization`,
        },
      };
    }
  }

  return schema;
}

export function buildProductAltText(product: Pick<Product, 'title' | 'category' | 'fabric'>): string {
  const parts = [product.title, product.category];
  if (product.fabric) parts.push(product.fabric);
  return `${parts.filter(Boolean).join(' — ')} wholesale women's Western wear by iQueen Lifestyle`;
}
