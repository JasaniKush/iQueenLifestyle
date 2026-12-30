import React from 'react';
import { WholesaleLandingTemplate } from '@/components/seo/WholesaleLandingTemplate';
import { COUNTRY_HREFLANG_ALTERNATES, buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({
  title: "Wholesale Women's Clothing Canada — Direct India Exporter",
  description:
    "Partner with iQueen Lifestyle for wholesale women's Western wear in Canada. 100-piece combined cart MOQ, FOB/CIF shipping to Toronto & Vancouver, and bilingual label readiness.",
  path: '/ca/womens-clothing-wholesale',
  ogLocale: 'en_CA',
  languages: COUNTRY_HREFLANG_ALTERNATES,
  keywords: [
    "women's clothing wholesale Canada",
    'wholesale boutique clothing Canada',
    'clothing manufacturers India Canada',
    'wholesale dresses Canada',
    'clothing exporters to Canada',
  ],
});

export default function CanadaWholesalePage() {
  return (
    <WholesaleLandingTemplate
      eyebrow="Canada Wholesale & Export Supply"
      title="Wholesale Women's Western Wear for Canadian Boutiques"
      subtitle="Direct-from-factory women's dresses, co-ord sets, tops, and tailored outerwear manufactured in Surat, India for Canadian boutiques, fashion retailers, and private-label brands."
      path="/ca/womens-clothing-wholesale"
      breadcrumbLabel="Canada Wholesale Women's Clothing"
      introHeading="Flexible Factory-Direct Wholesale Sourcing for Canadian Retailers"
      introParagraphs={[
        'Canadian boutiques and multi-brand retailers across Toronto, Vancouver, Montreal, and Calgary often face rigid pre-packs and importer markups from domestic distributors. iQueen Lifestyle ships directly from our Surat, India manufacturing facility.',
        'Our 100-piece combined cart MOQ lets Canadian buyers test multiple Western silhouettes—from evening dresses and jumpsuits to tailored blazers and co-ord sets—in a single wholesale order.',
      ]}
      highlights={[
        {
          title: '100-Piece Combined Cart MOQ',
          detail: 'Mix and match styles across your entire wholesale cart instead of buying 100 units of a single garment.',
        },
        {
          title: 'Canadian Bilingual Label Readiness',
          detail: 'Support for English and French fiber-content and dealer-identity labeling specifications on confirmed bulk orders.',
        },
        {
          title: 'Air & Ocean Freight to Canada',
          detail: 'FOB, CIF, and EXW shipping options coordinated for Vancouver, Montreal, and Toronto air/sea gateways.',
        },
      ]}
      sections={[
        {
          heading: 'Canadian Textile Labelling Considerations',
          body: [
            'Under Canada’s Textile Labelling and Advertising Regulations, mandatory consumer label information—including generic fiber content and dealer identity (or CA number)—must appear in both English and French.',
          ],
          bullets: [
            'Verified fabric composition details provided for every style in our digital catalogue',
            'Bilingual EN/FR care and composition label coordination for confirmed bulk runs',
            'Commercial Invoices and Packing Lists prepared for Canadian customs brokers',
          ],
        },
        {
          heading: 'Core Western Wear Lines for Canadian Seasons',
          body: [
            'From breathable Spring/Summer resortwear to structured Autumn/Winter layering, our catalogue supports year-round Canadian retail merchandising.',
          ],
          bullets: [
            'Tailored blazers, wool-blend outerwear, and wide-leg trousers',
            'Cocktail, midi, and evening dresses for boutique occasion edits',
            'Matching co-ord sets, satin blouses, and contemporary tops',
          ],
        },
      ]}
      faqs={[
        {
          q: 'What is the Minimum Order Quantity for Canadian wholesale buyers?',
          a: 'Our wholesale MOQ is 100 pieces across your combined cart. Canadian buyers can combine multiple dresses, tops, co-ords, and outerwear styles to reach 100 pieces.',
        },
        {
          q: 'Can iQueen Lifestyle support bilingual English/French labels for Canada?',
          a: 'Yes. For confirmed bulk production runs, we can coordinate custom woven/care labels featuring your required English and French text and dealer/CA details.',
        },
        {
          q: 'How do Canadian boutiques request a Proforma Invoice?',
          a: 'Register for wholesale buyer access or send your selected styles and destination city via WhatsApp (+91 96011 93420) or our Contact page.',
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
