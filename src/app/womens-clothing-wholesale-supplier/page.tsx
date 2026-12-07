import React from 'react';
import { WholesaleLandingTemplate } from '@/components/seo/WholesaleLandingTemplate';
import { buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({
  title: "Women's Clothing Wholesale Supplier — Direct B2B Stock",
  description:
    "Partner with iQueen Lifestyle as your women's clothing wholesale supplier. Combine styles to reach our 100-piece combined cart MOQ and submit formal RFQ quotations online.",
  path: '/womens-clothing-wholesale-supplier',
});

export default function WomensClothingWholesaleSupplierPage() {
  return (
    <WholesaleLandingTemplate
      eyebrow="B2B Wholesale Supply Partner"
      title="Women's Clothing Wholesale Supplier"
      subtitle="Flexible 100-piece combined cart sourcing engineered for fashion resellers, multi-brand retailers, and wholesale apparel distributors."
      path="/womens-clothing-wholesale-supplier"
      breadcrumbLabel="Clothing Wholesale Supplier"
      introHeading="Flexible Bulk Sourcing Built Around Modern Retail Merchandising"
      introParagraphs={[
        'Buying wholesale women’s clothing from traditional suppliers often forces buyers into rigid per-SKU minimums. At iQueen Lifestyle, our 100-piece Minimum Order Quantity applies across your complete wholesale cart.',
        'Whether your store needs 50 pieces of a printed co-ord set paired with 50 pieces of designer dresses, you gain assortment breadth while accessing direct Surat factory pricing.',
      ]}
      highlights={[
        {
          title: 'Zero Single-Style Lockup',
          detail: 'Combine dresses, tops, blazers, and co-ords in one RFQ cart to achieve the 100-piece export threshold.',
        },
        {
          title: 'Transparent RFQ Quotation',
          detail: 'Submit your wholesale cart online for free and receive a formal Proforma Invoice within 24 business hours.',
        },
        {
          title: 'Direct Merchandising Desk',
          detail: 'Coordinate custom size ratios, packaging specs, and target FOB pricing directly on WhatsApp or email.',
        },
      ]}
      sections={[
        {
          heading: 'How Our Wholesale Ordering Workflow Operates',
          body: [
            'Our digital wholesale portal streamlines selection for both domestic Indian buyers and overseas import teams.',
          ],
          bullets: [
            'Browse seasonal collections and filter styles by garment category',
            'Select preset quantities (50, 100, 150, 200) or enter any custom quantity per style',
            'Combine items until your wholesale cart reaches at least 100 total pieces',
            'Submit an RFQ or initiate an instant WhatsApp quotation request',
          ],
        },
        {
          heading: 'Who We Supply',
          body: [
            'We support verified commercial buyers looking for consistent Western wear quality and repeatable replenishment.',
          ],
          bullets: [
            'Independent womenswear boutiques and concept stores',
            'Multi-store retail chains and department buyers',
            'D2C e-commerce apparel brands and private-label resellers',
            'Regional wholesale fashion distributors',
          ],
        },
      ]}
      faqs={[
        {
          q: 'Do I have to order 100 pieces of a single product?',
          a: 'No. The 100-piece MOQ applies across your entire cart combined. For example, ordering 50 pieces of Product A plus 50 pieces of Product B satisfies the MOQ.',
        },
        {
          q: 'Does submitting a wholesale RFQ charge my card?',
          a: 'No. Submitting a wholesale enquiry through the cart is a free Request for Quotation with no automated payment charge.',
        },
      ]}
      relatedLinks={[
        { label: 'How to Order', href: '/how-to-order' },
        { label: '100-Piece Combined MOQ Policy', href: '/wholesale-moq' },
        { label: 'Wholesale Catalogue', href: '/catalogue' },
        { label: 'Wholesale Buyer Registration', href: '/register' },
      ]}
    />
  );
}
