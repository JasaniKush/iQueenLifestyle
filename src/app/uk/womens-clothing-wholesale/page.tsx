import React from 'react';
import { WholesaleLandingTemplate } from '@/components/seo/WholesaleLandingTemplate';
import { COUNTRY_HREFLANG_ALTERNATES, buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({
  title: "Wholesale Women's Clothing Supplier UK — Direct India Factory",
  description:
    "Source wholesale women's Western wear for UK boutiques directly from iQueen Lifestyle in Surat, India. Mix styles with a 100-piece combined cart MOQ and FOB/CIF UK shipping.",
  path: '/uk/womens-clothing-wholesale',
  ogLocale: 'en_GB',
  languages: COUNTRY_HREFLANG_ALTERNATES,
  keywords: [
    "wholesale women's clothing UK",
    'wholesale boutique clothing UK',
    'Indian clothing manufacturer UK',
    "women's western wear wholesale UK",
    'low MOQ wholesale clothing UK',
  ],
});

export default function UkWholesalePage() {
  return (
    <WholesaleLandingTemplate
      eyebrow="United Kingdom Wholesale & Export Supply"
      title="Wholesale Women's Western Wear for UK Boutiques"
      subtitle="Direct-from-factory women's dresses, co-ord sets, tops, and tailored outerwear manufactured in Surat, India for UK independent boutiques, e-commerce brands, and fashion wholesalers."
      path="/uk/womens-clothing-wholesale"
      breadcrumbLabel="UK Wholesale Women's Clothing"
      introHeading="Direct Factory Sourcing for UK Fashion Boutiques & Retailers"
      introParagraphs={[
        'UK boutiques and online womenswear labels often rely on domestic pack wholesalers in Manchester or London, paying intermediary markups and accepting fixed ratio packs. iQueen Lifestyle supplies UK commercial buyers directly from our manufacturing hub in Surat, Gujarat.',
        'With our 100-piece combined cart MOQ, UK buyers can combine evening dresses, co-ord sets, blouses, and tailored separates in one wholesale enquiry rather than committing 50–200 pieces to a single SKU.',
      ]}
      highlights={[
        {
          title: '100-Piece Combined Cart MOQ',
          detail: 'Mix and match multiple Western wear styles across your entire wholesale cart instead of buying rigid single-style packs.',
        },
        {
          title: 'UK 6–18 Size Grading',
          detail: 'Western silhouettes tailored to UK and European commercial fit charts across dresses, tops, co-ords, and suiting.',
        },
        {
          title: 'FOB / CIF / Air Freight to UK',
          detail: 'Export dispatches coordinated to UK sea ports or Heathrow/Manchester air cargo with commercial invoices and packing lists.',
        },
      ]}
      sections={[
        {
          heading: 'UK Textile & Product Labeling Readiness',
          body: [
            'Post-Brexit UK textile regulations require clear generic fiber composition labeling in English and responsible trader/producer identification under UK product safety guidelines.',
          ],
          bullets: [
            'Accurate fiber composition specifications (e.g., viscose, linen blends, polyester satin, cotton poplin)',
            'English wash and care labeling aligned with UK retail expectations',
            'Custom woven neck labels and hangtag options for confirmed bulk runs',
          ],
        },
        {
          heading: 'Seasonal Merchandising for the UK Calendar',
          body: [
            'Our digital lookbooks align with UK retail buying cycles—from Spring/Summer resort dresses and linen co-ord sets to Autumn/Winter blazers and partywear.',
          ],
          bullets: [
            'Cocktail, midi, and evening dresses for UK occasionwear boutiques',
            'Matching two-piece and three-piece co-ord sets',
            'Tailored blazers, shirts, jumpsuits, and wide-leg trousers',
          ],
        },
      ]}
      faqs={[
        {
          q: 'What is the Minimum Order Quantity for UK wholesale buyers?',
          a: 'Our wholesale MOQ is 100 pieces across your combined cart. You can mix dresses, co-ord sets, tops, shirts, jumpsuits, and outerwear to reach the 100-piece minimum.',
        },
        {
          q: 'How are UK wholesale orders shipped from India?',
          a: 'We support FOB, CIF, and EXW shipping terms, coordinating international air freight or sea cargo to the United Kingdom with export documentation.',
        },
        {
          q: 'Can UK boutiques request custom labels or specific size assortments?',
          a: 'Yes. You can discuss custom size ratios, colour assortments, and private-label branding with our export desk via WhatsApp (+91 96011 93420) or through your RFQ enquiry.',
        },
      ]}
      relatedLinks={[
        { label: 'Wholesale Catalogue', href: '/catalogue' },
        { label: 'Wholesale MOQ Policy', href: '/wholesale-moq' },
        { label: 'How to Order', href: '/how-to-order' },
        { label: "Women's Apparel Exporter India", href: '/womens-apparel-exporter-india' },
        { label: 'Contact Export Desk', href: '/contact' },
      ]}
    />
  );
}
