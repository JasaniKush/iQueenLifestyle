import React from 'react';
import { WholesaleLandingTemplate } from '@/components/seo/WholesaleLandingTemplate';
import { COUNTRY_HREFLANG_ALTERNATES, buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({
  title: "Women's Clothing Wholesale UAE & Dubai — 0% CEPA Duty",
  description:
    "Direct Indian women's Western wear wholesale supplier for Dubai and UAE boutiques. 100-piece combined cart MOQ, breathable fabrics, and India–UAE CEPA export documentation.",
  path: '/uae/womens-clothing-wholesale',
  ogLocale: 'en_AE',
  languages: COUNTRY_HREFLANG_ALTERNATES,
  keywords: [
    "women's clothing wholesale UAE",
    'Dubai boutique clothing suppliers',
    'Indian clothing manufacturer UAE',
    'western wear wholesale Dubai',
    'apparel exporter to UAE',
  ],
});

export default function UaeWholesalePage() {
  return (
    <WholesaleLandingTemplate
      eyebrow="UAE & GCC Wholesale Export Supply"
      title="Wholesale Women's Western Wear for UAE & Dubai Boutiques"
      subtitle="Contemporary women's dresses, co-ord sets, modest-friendly maxi silhouettes, and tailored separates manufactured in Surat, India for Dubai, Abu Dhabi, Sharjah, and GCC retailers."
      path="/uae/womens-clothing-wholesale"
      breadcrumbLabel="UAE Wholesale Women's Clothing"
      introHeading="Direct Surat Factory Supply to Dubai & GCC Fashion Buyers"
      introParagraphs={[
        'Dubai serves as the premier fashion retail and re-export hub for the UAE and wider GCC. iQueen Lifestyle partners directly with UAE boutiques, concept stores, and wholesale distributors from our manufacturing base in Surat, Gujarat.',
        'Through our 100-piece combined cart MOQ, UAE buyers can curate diverse assortments of breathable linen co-ords, satin eveningwear, and structured Western separates without over-committing to single styles.',
      ]}
      highlights={[
        {
          title: 'India–UAE CEPA Duty Advantage',
          detail: 'Qualifying ready-made garments exported from India to the UAE may benefit from 0% basic customs duty under CEPA with proper Certificate of Origin paperwork.',
        },
        {
          title: 'Climate-Ready & Modest Silhouettes',
          detail: 'Lightweight viscose, European linen blends, georgette, and full-length maxi, trouser, and co-ord sets suited for Gulf retail preferences.',
        },
        {
          title: '100-Piece Combined Cart MOQ',
          detail: 'Mix and match styles, colours, and sizes across your entire wholesale RFQ cart before requesting your Proforma Invoice.',
        },
      ]}
      sections={[
        {
          heading: 'UAE Import & Labeling Readiness',
          body: [
            'UAE retail compliance expects clear fiber composition, care instructions, and Arabic or bilingual product labeling depending on distribution channel requirements.',
          ],
          bullets: [
            'Commercial Invoices, Packing Lists, and Certificate of Origin support for UAE customs clearance',
            'Air freight dispatch to Dubai (DXB) / Sharjah or sea cargo to Jebel Ali',
            'Custom bilingual/care label coordination available for confirmed bulk orders',
          ],
        },
        {
          heading: 'High-Demand Categories for UAE Boutiques',
          body: [
            'Our Western wear collections balance contemporary international cuts with versatile coverage for year-round GCC merchandising.',
          ],
          bullets: [
            'Longline tailored blazers, wide-leg trousers, and modest maxi dresses',
            'Matching two-piece and three-piece resort and evening co-ord sets',
            'Satin, organza, and crepe blouses for festive and occasion drops',
          ],
        },
      ]}
      faqs={[
        {
          q: 'Do Indian garments qualify for preferential duty in the UAE?',
          a: 'Under the India–UAE Comprehensive Economic Partnership Agreement (CEPA), qualifying Indian apparel imports can be eligible for 0% basic customs duty when accompanied by a valid Certificate of Origin.',
        },
        {
          q: 'What is the minimum order quantity for Dubai and UAE buyers?',
          a: 'Our wholesale MOQ is 100 pieces across your combined cart. You can combine multiple styles from our catalogue to meet the 100-piece threshold.',
        },
        {
          q: 'How can UAE buyers request a quotation or sample?',
          a: 'Register for wholesale buyer access or message our export desk on WhatsApp (+91 96011 93420) with your selected SKUs and destination port in the UAE.',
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
