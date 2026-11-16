import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/lib/auth-context';
import { RfqProvider } from '@/lib/rfq-context';
import { RoleSwitcherModal } from '@/components/ui/RoleSwitcherModal';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

export const metadata: Metadata = {
  title: 'iQueen Lifestyle — AI-Powered International Fashion Catalogue & Wholesale Platform',
  description:
    'Premier B2B manufacturer, bulk supplier and international exporter of contemporary women’s Western wear. Fashion Beyond Borders.',
  keywords: [
    'Women Western Wear Manufacturer',
    'B2B Fashion Exporter',
    'Wholesale Dresses Manufacturer',
    'Clothing Bulk Supplier India',
    'Western Wear Factory Mumbai',
    'Private Label Fashion Export',
  ],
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
            <RoleSwitcherModal />
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </RfqProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
