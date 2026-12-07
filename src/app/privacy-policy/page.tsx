import React from 'react';
import Link from 'next/link';
import { buildMetadata } from '@/lib/seo';
import { Shield, ArrowLeft, Mail, MapPin, Phone, Lock, FileText, CheckCircle2 } from 'lucide-react';

export const metadata = buildMetadata({
  title: 'Privacy Policy',
  description: 'Official Privacy Policy for iQueen Lifestyle B2B wholesale platform. Learn how we handle buyer data, enquiries, and account information.',
  path: '/privacy-policy',
});

export default function PrivacyPolicyPage() {
  return (
    <div className="space-y-12 pb-24">
      {/* Header */}
      <section className="bg-charcoal-950 text-white py-16 border-b border-charcoal-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-charcoal-400 hover:text-gold-400 transition mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
          </Link>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold tracking-widest3 uppercase text-gold-400">
              Legal Documentation
            </span>
            <span className="text-charcoal-600">•</span>
            <span className="text-[10px] text-charcoal-400 font-mono">
              Effective Date: November 2026
            </span>
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold">
            Privacy Policy
          </h1>
          <p className="max-w-2xl text-xs sm:text-sm text-charcoal-300 font-light leading-relaxed">
            How iQueen Lifestyle collects, utilizes, stores, and protects business information and personal data across our B2B wholesale platform.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Quick Legal Navigation Sidebar */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="p-5 rounded-xl bg-champagne-50/60 border border-charcoal-200 space-y-3 sticky top-28">
              <h3 className="font-serif text-sm font-bold text-charcoal-900 uppercase tracking-wider">
                Legal &amp; Policy Pages
              </h3>
              <nav className="space-y-1 text-xs">
                <Link
                  href="/privacy-policy"
                  className="block px-3 py-2 rounded font-semibold bg-charcoal-900 text-white"
                >
                  Privacy Policy
                </Link>
                <Link
                  href="/terms-and-conditions"
                  className="block px-3 py-2 rounded text-charcoal-600 hover:bg-charcoal-100 transition"
                >
                  Terms and Conditions
                </Link>
                <Link
                  href="/shipping-policy"
                  className="block px-3 py-2 rounded text-charcoal-600 hover:bg-charcoal-100 transition"
                >
                  Shipping and Delivery Policy
                </Link>
                <Link
                  href="/refund-policy"
                  className="block px-3 py-2 rounded text-charcoal-600 hover:bg-charcoal-100 transition"
                >
                  Cancellation and Refund Policy
                </Link>
                <Link
                  href="/cookie-policy"
                  className="block px-3 py-2 rounded text-charcoal-600 hover:bg-charcoal-100 transition"
                >
                  Cookie Policy
                </Link>
              </nav>

              <div className="pt-4 border-t border-charcoal-200/80 text-[11px] text-charcoal-600 space-y-2">
                <div className="font-semibold text-charcoal-900">Direct Privacy Contact:</div>
                <div className="flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-gold-600 shrink-0" />
                  <a href="mailto:export@iqueenlifestyle.com" className="hover:text-gold-700 font-mono">
                    export@iqueenlifestyle.com
                  </a>
                </div>
                <div className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-gold-600 shrink-0" />
                  <a href="tel:+919601193420" className="hover:text-gold-700 font-mono">
                    +91 96011 93420
                  </a>
                </div>
              </div>
            </div>
          </aside>

          {/* Legal Prose */}
          <article className="lg:col-span-8 space-y-8 text-xs sm:text-sm text-charcoal-700 leading-relaxed">
            <section className="space-y-3">
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-charcoal-900">
                1. Overview &amp; Scope
              </h2>
              <p>
                iQueen Lifestyle (&ldquo;we,&rdquo; &ldquo;us,&rdquo; or &ldquo;our&rdquo;) operates as a wholesale manufacturer, bulk supplier, and exporter of women&apos;s Western wear based in Surat, Gujarat, India. This Privacy Policy applies to our website and B2B wholesale platform accessible at iqueenlifestyle.com.
              </p>
              <p>
                Because our business operates strictly as a Business-to-Business (B2B) enterprise, information collected through this platform is primarily related to commercial buyers, boutique owners, apparel retailers, and corporate entities seeking wholesale quotations and garment manufacturing services.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-charcoal-900">
                2. Information We Collect
              </h2>
              <p>
                We collect information directly from you when you interact with our platform:
              </p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  <strong>Buyer Registration Data:</strong> Contact person name, official business email, company/brand name, business classification (Wholesaler, Boutique Retailer, Brand/Chain, Distributor), destination country, and phone/WhatsApp number.
                </li>
                <li>
                  <strong>Quotation &amp; Cart Information:</strong> Garment silhouettes, requested style variants (colour, size), line-item quantities, and custom packaging or labeling notes.
                </li>
                <li>
                  <strong>Account &amp; Session Credentials:</strong> Authentication tokens and session identifiers stored via essential HTTP cookies to maintain your login state during platform navigation.
                </li>
                <li>
                  <strong>Document Uploads:</strong> When administrators or prospective buyers share specification sheets, tech-packs, or PDF catalogues, files are ingested strictly to process garment measurements, bill of materials, and production lead times.
                </li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-charcoal-900">
                3. Purpose of Data Processing
              </h2>
              <p>
                We process your business information exclusively for legitimate commercial purposes:
              </p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>Verifying wholesale credentials before granting access to proprietary tech-packs and detailed size grading.</li>
                <li>Calculating accurate FOB (Free on Board) and CIF (Cost, Insurance &amp; Freight) export quotation pricing.</li>
                <li>Communicating production timelines, fabric availability, and container packing specifications.</li>
                <li>Enforcing our wholesale combined cart Minimum Order Quantity (MOQ) of 100 pieces per order.</li>
                <li>Facilitating direct communication via official email and WhatsApp export channels.</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-charcoal-900">
                4. Data Storage &amp; Infrastructure
              </h2>
              <p>
                Our platform infrastructure utilizes industry-standard cloud providers:
              </p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  <strong>Hosting &amp; Edge Delivery:</strong> Hosted on Vercel&apos;s global edge network with encrypted transport (HTTPS/TLS) across all client connections.
                </li>
                <li>
                  <strong>Database &amp; File Storage:</strong> Database tables and media assets are managed via Supabase (PostgreSQL), protected with Row Level Security (RLS) policies to prevent cross-account record access.
                </li>
                <li>
                  <strong>Local Client Storage:</strong> Selected quotation items are temporarily cached in your browser&apos;s <code className="text-xs bg-charcoal-100 px-1 py-0.5 rounded font-mono">localStorage</code> so your wholesale cart is preserved during registration and login.
                </li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-charcoal-900">
                5. Third-Party Sharing &amp; Disclosures
              </h2>
              <p>
                We do not sell, rent, or trade your commercial data to third-party data brokers or marketing agencies. Information is shared only in the following limited situations:
              </p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  <strong>Logistics &amp; Customs Partners:</strong> When you confirm a quotation for production, delivery country and destination port details are shared with certified freight forwarding and customs clearance agents to coordinate shipping.
                </li>
                <li>
                  <strong>Legal Requirements:</strong> If mandated by applicable Indian or international export compliance laws, customs declarations, or statutory authorities.
                </li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-charcoal-900">
                6. Data Retention &amp; Account Control
              </h2>
              <p>
                We retain wholesale enquiry records and buyer profile details for the duration of our commercial relationship or as required by applicable tax and commercial recordkeeping legislation.
              </p>
              <p>
                You may request review, correction, or deletion of your buyer account details at any time by contacting our export administration desk at{' '}
                <a href="mailto:export@iqueenlifestyle.com" className="text-gold-700 font-semibold underline">
                  export@iqueenlifestyle.com
                </a>.
              </p>
            </section>

            <section className="space-y-3 p-5 rounded-xl bg-charcoal-50 border border-charcoal-200">
              <h2 className="font-serif text-lg font-bold text-charcoal-900 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-gold-600" />
                7. Privacy Officer Contact Details
              </h2>
              <p className="text-xs text-charcoal-600">
                For questions regarding this policy, wholesale data protection, or account removal:
              </p>
              <div className="text-xs font-medium space-y-1 text-charcoal-800">
                <div><strong>iQueen Lifestyle — Export Operations</strong></div>
                <div>U- 22-23, Upper Floor, Kuberji World, Surat - Kadodara Rd, Saroli, Surat, Gujarat 395010, India</div>
                <div>Email: <a href="mailto:export@iqueenlifestyle.com" className="font-mono text-gold-700">export@iqueenlifestyle.com</a></div>
                <div>Direct Desk / WhatsApp: <a href="tel:+919601193420" className="font-mono text-gold-700">+91 96011 93420</a></div>
              </div>
            </section>
          </article>
        </div>
      </div>
    </div>
  );
}
