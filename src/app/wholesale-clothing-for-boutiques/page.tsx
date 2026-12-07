import React from 'react';
import { WholesaleLandingTemplate } from '@/components/seo/WholesaleLandingTemplate';
import { buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({
  title: 'Wholesale Clothing for Boutiques — Curated Western Wear',
  description:
    'Source wholesale clothing for boutiques from iQueen Lifestyle. Mix designer dresses, co-ord sets, tops, and suiting across a 100-piece combined cart MOQ.',
  path: '/wholesale-clothing-for-boutiques',
});

export default function WholesaleClothingForBoutiquesPage() {
  return (
    <WholesaleLandingTemplate
      eyebrow="Boutique & Concept Store Sourcing"
      title="Wholesale Clothing for Boutiques"
      subtitle="Curate diverse seasonal racks of women's Western dresses, co-ord sets, and tailored separates with a 100-piece combined cart MOQ."
      path="/wholesale-clothing-for-boutiques"
      breadcrumbLabel="Wholesale Clothing for Boutiques"
      introHeading="Designed for Boutique Buyers Who Need Variety Without Excess Inventory"
      introParagraphs={[
        'Independent boutiques and curated fashion stores thrive on fresh silhouettes across every drop. Traditional factories force 50 to 100 pieces per individual style, tying up working capital.',
        'iQueen Lifestyle empowers boutique owners to combine multiple contemporary Western silhouettes across a single 100-piece order while benefiting from direct factory quality and customisation support.',
      ]}
      highlights={[
        {
          title: 'Mix & Match Across Categories',
          detail: 'Combine cocktail dresses, resort linen co-ords, and executive tops in the same wholesale order.',
        },
        {
          title: 'Custom Size & Colour Assortments',
          detail: 'Discuss bespoke size distributions, colourway splits, and packaging directly on WhatsApp.',
        },
        {
          title: 'Private-Label Branding Ready',
          detail: 'Upgrade confirmed bulk production runs with your boutique’s woven labels and branded hangtags.',
        },
      ]}
      sections={[
        {
          heading: 'Curated Seasonal Lookbooks for Retail Floors',
          body: [
            'Browse lookbooks aligned to year-round merchandising calendars across casual daywear, resort edits, and evening collections.',
          ],
          bullets: [
            'Autumn/Winter structured silhouettes and tailored separates',
            'Riviera Resort & breathable linen co-ord sets',
            'Urban executive Western wear for contemporary corporate wardrobes',
          ],
        },
        {
          heading: 'Simple Total-Quantity Ordering & Direct Quote Support',
          body: [
            'Select your total piece count on any product page (quick presets of 50, 100, 150, or 200 pcs, or any custom quantity) and submit your cart RFQ or request customisation on WhatsApp.',
          ],
          bullets: [
            'Transparent fabric and measurement details once buyer access is approved',
            'Buyer account approvals reviewed within 24 business hours',
          ],
        },
      ]}
      faqs={[
        {
          q: 'How can a boutique reach the 100-piece MOQ without over-ordering one dress?',
          a: 'Because our 100-piece MOQ applies across your combined cart, you can select smaller quantities across multiple dresses, co-ord sets, and tops until the cart reaches 100 pieces total.',
        },
        {
          q: 'Can boutiques request custom woven tags or boutique packaging?',
          a: 'Yes. For confirmed wholesale production runs, we provide woven neck labels, care tags, custom hangtags, and export carton packing tailored to your brand.',
        },
      ]}
      relatedLinks={[
        { label: 'Explore Collections', href: '/collections' },
        { label: 'Wholesale Catalogue', href: '/catalogue' },
        { label: 'Wholesale MOQ Explained', href: '/wholesale-moq' },
        { label: 'Frequently Asked Questions', href: '/faq' },
      ]}
    />
  );
}
