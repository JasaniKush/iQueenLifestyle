import type { Metadata } from 'next';
import Script from 'next/script';
import { Cormorant_Garamond, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/lib/auth-context';
import { RfqProvider } from '@/lib/rfq-context';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { GlobalRfqDrawer } from '@/components/rfq/GlobalRfqDrawer';
import { FloatingWhatsAppButton } from '@/components/layout/FloatingWhatsAppButton';
import { MobileBottomNav } from '@/components/layout/MobileBottomNav';
import { JsonLd } from '@/components/seo/JsonLd';
import { buildOrganizationSchema, buildWebSiteSchema } from '@/lib/seo';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-playfair',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

const googleSiteVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim();
const bingVerification = process.env.NEXT_PUBLIC_BING_VERIFICATION?.trim();
const rawGaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();
const gaMeasurementId = rawGaId && /^[A-Z0-9-]+$/i.test(rawGaId) ? rawGaId : undefined;

export const metadata: Metadata = {
  metadataBase: new URL('https://iqueenlifestyle.com'),
  applicationName: 'iQueen Lifestyle',
  title: {
    default: "iQueen Lifestyle | Women's Western Wear Manufacturer & Exporter",
    template: '%s | iQueen Lifestyle',
  },
  description:
    "iQueen Lifestyle is a women's Western Wear manufacturer and international wholesale exporter from India. Discover premium collections, bulk ordering and export solutions.",
  keywords: [
    "Women's Western Wear Manufacturer in India",
    "Women's Clothing Manufacturer in India",
    "Women's Western Wear Wholesale Supplier",
    "Women's Apparel Exporter from India",
    "Wholesale Women's Clothing Supplier",
    'Ladies Western Wear Manufacturer',
    "Bulk Women's Clothing Supplier",
    'Western Wear Wholesale India',
    'Boutique Clothing Wholesale Supplier',
    "Private Label Women's Clothing Manufacturer",
  ],
  authors: [{ name: 'iQueen Lifestyle' }],
  creator: 'iQueen Lifestyle',
  publisher: 'iQueen Lifestyle',
  ...(googleSiteVerification || bingVerification
    ? {
        verification: {
          ...(googleSiteVerification ? { google: googleSiteVerification } : {}),
          ...(bingVerification ? { other: { 'msvalidate.01': bingVerification } } : {}),
        },
      }
    : {}),
  icons: {
    icon: [
      { url: '/icon.png', type: 'image/png', sizes: '500x500' },
      { url: '/favicon.ico', sizes: '16x16 32x32 48x48 64x64' },
    ],
    shortcut: '/favicon.ico',
    apple: [{ url: '/icon.png', sizes: '500x500', type: 'image/png' }],
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://iqueenlifestyle.com',
    siteName: 'iQueen Lifestyle',
    title: "iQueen Lifestyle | Women's Western Wear Manufacturer & Exporter",
    description:
      "iQueen Lifestyle is a women's Western Wear manufacturer and international wholesale exporter from India. Discover premium collections, bulk ordering and export solutions.",
    images: [
      {
        url: '/og-logo.png',
        width: 1200,
        height: 630,
        alt: "iQueen Lifestyle — Women's Western Wear Manufacturer & International Exporter",
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: "iQueen Lifestyle | Women's Western Wear Manufacturer & Exporter",
    description:
      "iQueen Lifestyle is a women's Western Wear manufacturer and international wholesale exporter from India. Discover premium collections, bulk ordering and export solutions.",
    images: ['/og-logo.png'],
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
    <html lang="en" className={`${cormorant.variable} ${plusJakarta.variable}`}>
      <body className="min-h-screen flex flex-col bg-white text-charcoal-900 selection:bg-gold-500 selection:text-white">
        <JsonLd data={[buildOrganizationSchema(), buildWebSiteSchema()]} />
        {gaMeasurementId && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${gaMeasurementId}`}
              strategy="afterInteractive"
            />
            <Script id="google-analytics-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${gaMeasurementId}');`}
            </Script>
          </>
        )}
        <AuthProvider>
          <RfqProvider>
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
            <GlobalRfqDrawer />
            <FloatingWhatsAppButton />
            <MobileBottomNav />
          </RfqProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
