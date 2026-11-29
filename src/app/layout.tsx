import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/lib/auth-context';
import { RfqProvider } from '@/lib/rfq-context';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { GlobalRfqDrawer } from '@/components/rfq/GlobalRfqDrawer';

export const metadata: Metadata = {
  metadataBase: new URL('https://iqueenlifestyle.com'),
  title: {
    default: 'iQueen Lifestyle — AI-Powered International Fashion Catalogue & Wholesale Platform',
    template: '%s | iQueen Lifestyle',
  },
  description:
    'Premier B2B manufacturer, bulk supplier and international exporter of contemporary women’s Western wear. Fashion Beyond Borders.',
  keywords: [
    'Women Western Wear Manufacturer',
    'B2B Fashion Exporter',
    'Wholesale Dresses Manufacturer',
    'Clothing Bulk Supplier India',
    'Western Wear Factory Surat Gujarat',
    'Apparel Manufacturer Surat',
    'Private Label Fashion Export',
  ],
  authors: [{ name: 'iQueen Lifestyle' }],
  creator: 'iQueen Lifestyle',
  publisher: 'iQueen Lifestyle',
  alternates: {
    canonical: 'https://iqueenlifestyle.com',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://iqueenlifestyle.com',
    siteName: 'iQueen Lifestyle',
    title: 'iQueen Lifestyle — B2B Women Western Wear Manufacturer & Exporter',
    description:
      'Direct manufacturer & bulk exporter of contemporary women’s Western wear. Combined Cart MOQ: 100 Pcs. Worldwide FOB/CIF delivery.',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=1200&auto=format&fit=crop',
        width: 1200,
        height: 630,
        alt: 'iQueen Lifestyle Wholesale Fashion',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'iQueen Lifestyle — B2B Women Western Wear Manufacturer & Exporter',
    description:
      'Direct manufacturer & bulk exporter of contemporary women’s Western wear. Combined Cart MOQ: 100 Pcs.',
    images: ['https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=1200&auto=format&fit=crop'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-white text-charcoal-900 selection:bg-gold-500 selection:text-white">
        <AuthProvider>
          <RfqProvider>
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
            <GlobalRfqDrawer />
          </RfqProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
