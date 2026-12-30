import React from 'react';
import { WholesaleLandingTemplate } from '@/components/seo/WholesaleLandingTemplate';
import { COUNTRY_HREFLANG_ALTERNATES, buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({
  title: "Wholesale Women's Clothing USA — Low Mixed MOQ Manufacturer",
  description:
    "Direct Indian women's Western wear manufacturer supplying US boutiques and D2C brands. 100-piece combined cart MOQ, US FTC label readiness, and FOB/CIF shipping to the USA.",
  path: '/us/womens-clothing-wholesale',
  ogLocale: 'en_US',
  languages: COUNTRY_HREFLANG_ALTERNATES,
  keywords: [
    "women's clothing wholesale USA",
    'wholesale boutique clothing suppliers USA',
    "women's apparel manufacturer India",
    'low MOQ clothing manufacturer',
    'mixed MOQ wholesale clothing',
  ],
});

export default function UsaWholesalePage() {
  return (
    <WholesaleLandingTemplate
      eyebrow="United States Wholesale & Export Supply"
      title="Wholesale Women's Western Wear Manufacturer for US Boutiques"
      subtitle="Factory-direct women's dresses, co-ord sets, tops, and tailored suiting manufactured in Surat, India for US independent boutiques, online fashion brands, and wholesale importers."
      path="/us/womens-clothing-wholesale"
      breadcrumbLabel="USA Wholesale Women's Clothing"
      introHeading="Beat Rigid Pre-Packs with Direct India Factory Sourcing & 100-Pc Mixed MOQ"
      introParagraphs={[
        'US boutique buyers and emerging D2C fashion labels often struggle between rigid LA Fashion District pre-packs and overseas factories demanding 300–500 pieces per style. iQueen Lifestyle bridges that gap from our Surat, Gujarat production hub.',
        'Our 100-piece combined cart MOQ lets US buyers mix dresses, co-ord sets, satin tops, and blazers across a single wholesale order while accessing direct manufacturer pricing.',
      ]}
      highlights={[
        {
          title: '100-Piece Combined Cart MOQ',
          detail: 'Combine multiple Western styles in one RFQ cart instead of locking capital into 200+ units of a single design.',
        },
        {
          title: 'US FTC Labeling Readiness',
          detail: 'Support for English fiber content, "Made in India" country-of-origin, permanent care instructions, and RN/importer identity.',
        },
        {
          title: 'FOB / CIF / Air Cargo to USA',
          detail: 'International air and ocean freight coordination for US East Coast, West Coast, and inland commercial buyers.',
        },
      ]}
      sections={[
        {
          heading: 'US FTC Apparel Import Compliance Readiness',
          body: [
            'Apparel imported into the United States must comply with Federal Trade Commission (FTC) textile and care labeling rules to clear US customs smoothly.',
          ],
          bullets: [
            'Accurate generic fiber names and percentages by weight in English',
            'Permanent care instruction labeling and prominent "Made in India" origin tags',
            'Space for your US company name or FTC-issued RN number on custom-branded runs',
          ],
        },
        {
          heading: 'Built for US Boutiques & E-Commerce Labels',
          body: [
            'Our contemporary Western silhouettes are designed for year-round US retail—spanning resort dresses, cocktail midi styles, executive blazers, and co-ord sets.',
          ],
          bullets: [
            'US 0–16 / XS–XXL commercial grading support',
            'Transparent fabric specifications visible to approved wholesale buyers',
            'Direct WhatsApp merchandising support (+91 96011 93420) for custom assortments',
          ],
        },
      ]}
      faqs={[
        {
          q: 'How does iQueen Lifestyle’s MOQ compare to other Indian manufacturers supplying the USA?',
          a: 'Many Indian export factories require 200 to 500 pieces per individual style. Our 100-piece MOQ applies across your entire combined cart, making it practical for US boutiques and growing online brands.',
        },
        {
          q: 'Can you include US FTC-compliant care, fiber, and "Made in India" labels?',
          a: 'Yes. We provide complete fiber composition details and can coordinate permanent care, origin, and RN/company-name labeling on confirmed wholesale orders.',
        },
        {
          q: 'How do US buyers start a wholesale order or request samples?',
          a: 'Browse our catalogue publicly, apply for a verified wholesale buyer account, or message our export desk on WhatsApp (+91 96011 93420) for sample and Proforma Invoice details.',
        },
      ]}
      relatedLinks={[
        { label: 'Wholesale Catalogue', href: '/catalogue' },
        { label: "Women's Western Wear Manufacturer India", href: '/womens-western-wear-manufacturer-india' },
        { label: 'Wholesale MOQ Policy', href: '/wholesale-moq' },
        { label: 'How to Order', href: '/how-to-order' },
        { label: 'Contact Export Desk', href: '/contact' },
      ]}
    />
  );
}
