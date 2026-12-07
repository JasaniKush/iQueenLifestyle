import React from 'react';
import Link from 'next/link';
import { buildMetadata } from '@/lib/seo';
import { ArrowLeft, Mail, Phone, MapPin, CheckCircle, AlertCircle } from 'lucide-react';

export const metadata = buildMetadata({
  title: 'Terms and Conditions',
  description: 'B2B Wholesale Terms and Conditions for iQueen Lifestyle. Details on our 100-piece combined cart MOQ, quotation workflow, and export terms.',
  path: '/terms-and-conditions',
});

export default function TermsAndConditionsPage() {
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
              Commercial Terms
            </span>
            <span className="text-charcoal-600">•</span>
            <span className="text-[10px] text-charcoal-400 font-mono">
              Effective Date: November 2026
            </span>
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold">
            Terms &amp; Conditions
          </h1>
          <p className="max-w-2xl text-xs sm:text-sm text-charcoal-300 font-light leading-relaxed">
            Governing rules, wholesale commercial policies, and contractual framework for B2B transactions with iQueen Lifestyle.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Navigation Sidebar */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="p-5 rounded-xl bg-champagne-50/60 border border-charcoal-200 space-y-3 sticky top-28">
              <h3 className="font-serif text-sm font-bold text-charcoal-900 uppercase tracking-wider">
                Legal &amp; Policy Pages
              </h3>
              <nav className="space-y-1 text-xs">
                <Link
                  href="/privacy-policy"
                  className="block px-3 py-2 rounded text-charcoal-600 hover:bg-charcoal-100 transition"
                >
                  Privacy Policy
                </Link>
                <Link
                  href="/terms-and-conditions"
                  className="block px-3 py-2 rounded font-semibold bg-charcoal-900 text-white"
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
                <div className="font-semibold text-charcoal-900">Commercial Inquiries:</div>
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
                1. B2B Wholesale Only
              </h2>
              <p>
                iQueen Lifestyle is an apparel manufacturing and export enterprise. This platform is strictly reserved for commercial businesses, apparel importers, retail buyers, boutique owners, and institutional fashion distributors. We do not sell retail items directly to individual retail end-consumers.
              </p>
              <p>
                By registering an account or submitting an enquiry, you warrant that you are acting on behalf of a registered corporate entity or bona fide commercial enterprise.
              </p>
            </section>

            <section className="space-y-3 p-5 rounded-xl bg-champagne-50/70 border border-gold-300">
              <div className="flex items-center gap-2 text-gold-900 font-bold font-serif text-base">
                <CheckCircle className="w-5 h-5 text-gold-600 shrink-0" />
                2. Combined Cart Minimum Order Quantity (MOQ)
              </div>
              <p className="text-xs text-charcoal-800 leading-relaxed">
                Our wholesale export policy enforces a <strong>Combined Cart MOQ of 100 pieces total</strong> per order across our entire platform:
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-xs text-charcoal-700">
                <li>
                  <strong>Mix &amp; Match Freedom:</strong> Buyers can combine different designs, collections, sizes, and colours to achieve the 100-piece threshold.
                </li>
                <li>
                  <strong>No Single-Product 50 MOQ:</strong> We do not impose an arbitrary 50-piece minimum on any individual style or colour variant.
                </li>
                <li>
                  <strong>System Validation:</strong> Requests for Quotation (RFQs) below 100 combined pieces cannot proceed to final quotation submission.
                </li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-charcoal-900">
                3. Quotation &amp; Order Confirmation Workflow
              </h2>
              <p>
                Submitting a quotation request through the website cart is a <strong>Request for Quotation (RFQ)</strong> and does not constitute a binding sales agreement or financial charge:
              </p>
              <ol className="list-decimal pl-5 space-y-2">
                <li>
                  <strong>RFQ Submission:</strong> The buyer submits their desired product variants, quantities, destination port, and custom branding notes.
                </li>
                <li>
                  <strong>Merchandiser Review:</strong> Our international merchandising team reviews current production capacity, raw fabric availability, and prepares official FOB or CIF quotation pricing.
                </li>
                <li>
                  <strong>Proforma Invoice (PI):</strong> A binding agreement is formed only when both parties execute a formal Proforma Invoice specifying confirmed unit rates, payment schedules, production lead times, and port specifications.
                </li>
              </ol>
            </section>

            <section className="space-y-3">
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-charcoal-900">
                4. Pricing, Currency &amp; Quotation Validity
              </h2>
              <p>
                Pricing provided through preliminary catalogues or initial estimates is subject to market fluctuations in fabric commodities, yarn prices, currency foreign exchange rates, and international freight surcharges. Formal written quotations issued on a Proforma Invoice remain valid for the period specified therein (typically 14 calendar days).
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-charcoal-900">
                5. Commercial Payment Terms
              </h2>
              <p>
                Production and dispatch occur in accordance with commercial wholesale practices agreed upon within the Proforma Invoice:
              </p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>Payment is conducted via certified commercial banking channels (Telegraphic Transfer / Wire Transfer or Irrevocable Letter of Credit / LC).</li>
                <li>Production commences upon receipt of the agreed deposit or confirmed LC.</li>
                <li>Final balance is due prior to bill of lading release or dispatch according to agreed Incoterms.</li>
                <li>Online consumer payment gateways and dummy digital card checkouts are not utilized on this platform.</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-charcoal-900">
                6. Intellectual Property &amp; Brand Usage
              </h2>
              <p>
                All digital silhouettes, catalogue photography, garment descriptions, tech-pack layouts, software code, and trademark assets displayed on this platform are the proprietary intellectual property of iQueen Lifestyle.
              </p>
              <p>
                Verified wholesale buyers who have placed confirmed production orders receive limited license to use official product imagery for marketing and reselling the specific styles procured from iQueen Lifestyle. Unauthorized automated scraping, public reproduction, or copying of digital assets without a written agreement is prohibited.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-charcoal-900">
                7. Limitation of Liability
              </h2>
              <p>
                To the maximum extent permitted by applicable commercial law, iQueen Lifestyle shall not be liable for indirect, incidental, or consequential damages, including loss of anticipated commercial profits or port demurrage caused by events outside our reasonable operational control.
              </p>
            </section>

            <section className="space-y-3 p-5 rounded-xl bg-charcoal-50 border border-charcoal-200">
              <h2 className="font-serif text-lg font-bold text-charcoal-900">
                8. Governing Law &amp; Jurisdiction
              </h2>
              <p className="text-xs text-charcoal-600">
                These Terms and Conditions, commercial quotations, and any contractual disputes arising from transactions shall be governed exclusively by the laws of India. Any legal proceedings or dispute arbitrations shall fall under the exclusive jurisdiction of the competent courts in <strong>Surat, Gujarat, India</strong>.
              </p>
            </section>
          </article>
        </div>
      </div>
    </div>
  );
}
