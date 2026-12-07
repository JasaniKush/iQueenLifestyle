import React from 'react';
import { WholesaleLandingTemplate } from '@/components/seo/WholesaleLandingTemplate';
import { buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({
  title: "Women's Western Wear Manufacturer in India",
  description:
    "iQueen Lifestyle is a direct women's Western wear manufacturer in Surat, India producing dresses, co-ord sets, tops, jumpsuits, and outerwear with 100-piece combined cart MOQ.",
  path: '/womens-western-wear-manufacturer-india',
});

export default function WomensWesternWearManufacturerIndiaPage() {
  return (
    <WholesaleLandingTemplate
      eyebrow="Direct Factory Production in Surat, Gujarat"
      title="Women's Western Wear Manufacturer in India"
      subtitle="Full-package CMT and FOB Western apparel manufacturing engineered for international fashion boutiques, department stores, and private-label brands."
      path="/womens-western-wear-manufacturer-india"
      breadcrumbLabel="Western Wear Manufacturer India"
      introHeading="Precision Western Silhouette Manufacturing from India's Textile Capital"
      introParagraphs={[
        'Headquartered in Saroli, Surat, Gujarat, iQueen Lifestyle manufactures contemporary women’s Western wear directly for wholesale distributors, e-commerce labels, and retail chains without trading intermediaries.',
        'Our production lines handle evening dresses, tailored power blazers, matching co-ord sets, Fluid georgette and viscose tops, jumpsuits, and resortwear graded accurately across UK, EU, and US fit specifications.',
      ]}
      highlights={[
        {
          title: 'Combined Cart MOQ: 100 Pieces',
          detail: 'Mix and match multiple Western wear styles across your entire wholesale cart instead of 100 units per design.',
        },
        {
          title: 'CAD Grading (UK / EU / US)',
          detail: 'Pattern grading across UK 6–18 and EU 34–46 sizing with counter-samples dispatched via DHL express.',
        },
        {
          title: 'AQL 2.5 Quality Control',
          detail: '4-point fabric roll checks, inline stitching verification, and 100% final pre-packing audit.',
        },
      ]}
      sections={[
        {
          heading: 'Core Western Apparel Categories Manufactured',
          body: [
            'Our dedicated sewing lines produce season-ready collections tailored to Western market drape, lining finishes, and colourfastness expectations.',
          ],
          bullets: [
            'Cocktail, evening, midi, and tiered resort dresses',
            'Matching two-piece and three-piece co-ord sets',
            'Woven satin blouses, ribbed knit tops, and structured shirts',
            'Tailored blazers, jumpsuits, skirts, and wide-leg trousers',
          ],
        },
        {
          heading: 'Private Label (OEM/ODM) & Custom Development',
          body: [
            'Brands and boutiques seeking exclusive production runs can request custom woven neck labels, care tags, hangtags, and carton specifications.',
          ],
          bullets: [
            'Direct fabric sourcing across linen blends, viscose twills, crepe, georgette, and cotton',
            'Fit and counter-sample turnaround prior to bulk sign-off',
            'Custom colourways and size distributions coordinated via WhatsApp (+91 96011 93420)',
          ],
        },
      ]}
      faqs={[
        {
          q: 'Where is iQueen Lifestyle’s manufacturing facility located?',
          a: 'Our factory and export office are located at U- 22-23, Upper Floor, Kuberji World, Surat - Kadodara Rd, Saroli, Surat, Gujarat 395010, India.',
        },
        {
          q: 'What is the minimum order quantity to start manufacturing?',
          a: 'Our wholesale MOQ is 100 pieces across your combined cart. You can combine different styles rather than committing 100 pieces to one style.',
        },
      ]}
      relatedLinks={[
        { label: 'Our Manufacturing Facility', href: '/manufacturing' },
        { label: "Women's Clothing Wholesale Supplier", href: '/womens-clothing-wholesale-supplier' },
        { label: 'Wholesale Catalogue', href: '/catalogue' },
        { label: 'Curated Collections', href: '/collections' },
      ]}
    />
  );
}
