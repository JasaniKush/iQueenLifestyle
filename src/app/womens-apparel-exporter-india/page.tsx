import React from 'react';
import { WholesaleLandingTemplate } from '@/components/seo/WholesaleLandingTemplate';
import { COUNTRY_HREFLANG_ALTERNATES, buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({
  title: "Women's Apparel Exporter from India — FOB & CIF Worldwide",
  description:
    "Trusted women's apparel exporter from India supplying global retail buyers with FOB, CIF, and EXW shipping, AQL 2.5 inspection, and export-compliant garment packaging.",
  path: '/womens-apparel-exporter-india',
  languages: COUNTRY_HREFLANG_ALTERNATES,
});

export default function WomensApparelExporterIndiaPage() {
  return (
    <WholesaleLandingTemplate
      eyebrow="International Garment Export"
      title="Women's Apparel Exporter from India"
      subtitle="Reliable FOB, CIF, and EXW export dispatches from Surat, India to boutique chains, fashion retailers, and distributors worldwide."
      path="/womens-apparel-exporter-india"
      breadcrumbLabel="Women's Apparel Exporter"
      introHeading="Structured Export Execution from Sample Dispatch to Final Delivery"
      introParagraphs={[
        'International apparel sourcing demands clear communication, verified sizing accuracy, and dependable logistics documentation. iQueen Lifestyle coordinates end-to-end garment exports directly from our Surat production hub.',
        'From express air-courier sample batches to consolidated ocean and air freight shipments, every Proforma Invoice clearly outlines Incoterms, production lead times, and packing standards.',
      ]}
      highlights={[
        {
          title: 'FOB, CIF & EXW Shipping',
          detail: 'Flexible export Incoterms tailored to your destination port, customs broker, or air cargo schedule.',
        },
        {
          title: 'Pre-Production Samples',
          detail: 'Fit and counter samples shipped within 5–7 working days via DHL Express prior to bulk sign-off.',
        },
        {
          title: 'SEDEX SMETA 4-Pillar Compliance',
          detail: 'Ethical audit standards covering safe work floors, fair wages, and chemical safety norms.',
        },
      ]}
      sections={[
        {
          heading: 'International Freight & Logistics Support',
          body: [
            'We partner with experienced freight forwarders to streamline cross-border clearance for overseas commercial buyers.',
          ],
          bullets: [
            'Consolidated international air freight and sea cargo loading',
            'Commercial Invoices, Packing Lists, and export documentation',
            'Carton barcoding, hanger packing, and moisture-protected polybagging options',
          ],
        },
        {
          heading: 'Production Lead Times & Communication',
          body: [
            'Standard production runs generally complete in 3 to 6 weeks depending on embroidery, fabric procurement, and batch complexity.',
          ],
          bullets: [
            'Exact schedules confirmed upfront on your official Proforma Invoice',
            'Direct WhatsApp and email merchandising support (+91 96011 93420 / export@iqueenlifestyle.com)',
          ],
        },
        {
          heading: 'International Export Corridors (FOB / CIF Dispatch)',
          body: [
            'From our Surat, Gujarat manufacturing hub, iQueen Lifestyle supplies wholesale women’s Western wear to international boutiques, fashion retailers, and distributors across key global trade corridors.',
          ],
          bullets: [
            'Middle East & GCC (UAE / Dubai, Saudi Arabia, Qatar, Kuwait, Oman): Resortwear, co-ord sets, and occasion dresses with consolidated air/sea dispatch',
            'United Kingdom & Europe: Tailored blazers, satin midi dresses, and structured Western separates graded to international sizing standards',
            'USA, Canada, Australia & Singapore: Combined 100-piece cart MOQ across mixed styles with full FOB/CIF commercial export documentation',
          ],
        },
      ]}
      faqs={[
        {
          q: 'Which Incoterms does iQueen Lifestyle support for export?',
          a: 'We support FOB (Free on Board from Indian departure ports), CIF (Cost, Insurance & Freight to your destination port), and EXW (Ex-Works Surat).',
        },
        {
          q: 'Can overseas buyers verify samples before bulk production?',
          a: 'Yes. Once your RFQ terms are reviewed, we prepare and dispatch counter-samples via international air express for your fit and fabric inspection.',
        },
      ]}
      relatedLinks={[
        { label: 'UK Wholesale', href: '/uk/womens-clothing-wholesale' },
        { label: 'UAE & Dubai Wholesale', href: '/uae/womens-clothing-wholesale' },
        { label: 'Germany (Damenmode Großhandel)', href: '/de/damenmode-grosshandel' },
        { label: 'Australia Wholesale', href: '/au/womens-clothing-wholesale' },
        { label: 'Canada Wholesale', href: '/ca/womens-clothing-wholesale' },
        { label: 'USA Wholesale', href: '/us/womens-clothing-wholesale' },
        { label: 'Shipping & Delivery Policy', href: '/shipping-policy' },
        { label: "Women's Western Wear Manufacturer", href: '/womens-western-wear-manufacturer-india' },
        { label: 'Contact Export Directors', href: '/contact' },
      ]}
    />
  );
}
