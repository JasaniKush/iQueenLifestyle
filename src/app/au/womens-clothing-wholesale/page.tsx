import React from 'react';
import { WholesaleLandingTemplate } from '@/components/seo/WholesaleLandingTemplate';
import { COUNTRY_HREFLANG_ALTERNATES, buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({
  title: "Wholesale Women's Clothing Australia — ECTA Duty Advantage",
  description:
    "Source wholesale women's Western wear for Australian boutiques from iQueen Lifestyle in Surat, India. 100-piece combined cart MOQ, natural-fiber styles, and India–Australia ECTA export support.",
  path: '/au/womens-clothing-wholesale',
  ogLocale: 'en_AU',
  languages: COUNTRY_HREFLANG_ALTERNATES,
  keywords: [
    "women's clothing wholesale Australia",
    'wholesale boutique clothing Australia',
    'clothing manufacturer India Australia',
    'wholesale dresses Australia',
    'Indian apparel exporter Australia',
  ],
});

export default function AustraliaWholesalePage() {
  return (
    <WholesaleLandingTemplate
      eyebrow="Australia & APAC Wholesale Export"
      title="Wholesale Women's Western Wear for Australian Boutiques"
      subtitle="Direct factory manufacturing of women's dresses, linen co-ord sets, tops, and tailored separates in Surat, India for independent boutiques and online labels across Sydney, Melbourne, Brisbane, and Perth."
      path="/au/womens-clothing-wholesale"
      breadcrumbLabel="Australia Wholesale Women's Clothing"
      introHeading="Counter-Seasonal Direct Factory Sourcing for Australian Retailers"
      introParagraphs={[
        'Australian boutique owners face high landed wholesale prices from domestic distributors and opposite-season inventory gaps. iQueen Lifestyle manufactures women’s Western wear directly in Surat, India—giving Australian retailers direct factory pricing and flexible seasonal drops.',
        'With our 100-piece combined cart MOQ, Australian boutiques can mix resort dresses, breathable linen co-ord sets, and structured separates in one order.',
      ]}
      highlights={[
        {
          title: 'India–Australia ECTA Tariff Benefits',
          detail: 'Qualifying Indian apparel imports into Australia may access preferential or 0% customs duty under the India–Australia Economic Cooperation and Trade Agreement (ECTA).',
        },
        {
          title: 'Counter-Seasonal Buying Alignment',
          detail: 'Year-round production supports Australian Summer resort drops (Oct–Feb) as well as Australian Winter tailoring (May–Aug).',
        },
        {
          title: '100-Piece Combined Cart MOQ',
          detail: 'Combine multiple Western wear silhouettes across your wholesale cart instead of committing to high single-style minimums.',
        },
      ]}
      sections={[
        {
          heading: 'Australian Import & Labeling Compliance (ACCC)',
          body: [
            'Australian consumer and customs rules require accurate, permanent care labeling and clear country-of-origin marking on imported apparel.',
          ],
          bullets: [
            'Permanent care instructions in English or ISO 3758 symbols aligned with ACCC Care Labelling standards',
            'Clear "Made in India" country-of-origin marking for Australian border clearance',
            'Air express and ocean freight coordination to Sydney, Melbourne, Brisbane, and Fremantle',
          ],
        },
        {
          heading: 'Popular Categories for Australian Boutiques',
          body: [
            'Our natural-fiber and contemporary Western lines suit Australia’s coastal lifestyle and metropolitan retail floors.',
          ],
          bullets: [
            'Breathable European linen co-ord sets and relaxed resort dresses',
            'Cocktail, midi, and tiered chiffon/georgette dresses',
            'Tailored blazers, wide-leg trousers, and everyday woven tops',
          ],
        },
      ]}
      faqs={[
        {
          q: 'How does the India–Australia ECTA help Australian clothing boutiques?',
          a: 'Under the India–Australia ECTA, qualifying Indian ready-made garments can enter Australia at preferential or zero customs duty when supported by valid origin documentation.',
        },
        {
          q: 'What is the MOQ for wholesale orders shipped to Australia?',
          a: 'Our combined cart MOQ is 100 pieces across your entire order, allowing Australian buyers to mix styles, colours, and sizes.',
        },
        {
          q: 'Can Australian buyers request counter-seasonal stock or custom labels?',
          a: 'Yes. Contact our export desk via WhatsApp (+91 96011 93420) or register as a wholesale buyer to discuss upcoming seasonal drops and custom labeling.',
        },
      ]}
      relatedLinks={[
        { label: 'Wholesale Catalogue', href: '/catalogue' },
        { label: 'Collections', href: '/collections' },
        { label: 'Wholesale MOQ Policy', href: '/wholesale-moq' },
        { label: "Women's Apparel Exporter India", href: '/womens-apparel-exporter-india' },
        { label: 'Contact Export Desk', href: '/contact' },
      ]}
    />
  );
}
