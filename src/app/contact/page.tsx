import React from 'react';
import { ContactClient } from '@/components/contact/ContactClient';
import { JsonLd } from '@/components/seo/JsonLd';
import { buildBreadcrumbSchema, buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({
  title: 'Contact & Wholesale Enquiry — Export Sourcing Desk',
  description:
    'Contact iQueen Lifestyle in Surat, Gujarat, India for bulk women’s Western wear manufacturing quotes, FOB/CIF export enquiries, and private-label sampling.',
  path: '/contact',
});

export default function ContactPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Contact Us', path: '/contact' },
        ])}
      />
      <ContactClient />
    </>
  );
}
