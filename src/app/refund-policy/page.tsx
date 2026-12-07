import React from 'react';
import Link from 'next/link';
import { buildMetadata } from '@/lib/seo';
import { ArrowLeft, Mail, Phone, RefreshCw, AlertCircle, CheckCircle, ShieldCheck } from 'lucide-react';

export const metadata = buildMetadata({
  title: 'Cancellation and Refund Policy',
  description: 'Wholesale order cancellation rules, quality inspection protocols, and replacement terms for iQueen Lifestyle B2B manufacturing.',
  path: '/refund-policy',
});

export default function RefundPolicyPage() {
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
              Commercial Policy
            </span>
            <span className="text-charcoal-600">•</span>
            <span className="text-[10px] text-charcoal-400 font-mono">
              Effective Date: November 2026
            </span>
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold">
            Cancellation &amp; Refund Policy
          </h1>
          <p className="max-w-2xl text-xs sm:text-sm text-charcoal-300 font-light leading-relaxed">
            Distinguishing wholesale RFQ enquiries from confirmed custom manufacturing runs, quality assurance inspection, and claims resolution.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Sidebar */}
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
                  className="block px-3 py-2 rounded font-semibold bg-charcoal-900 text-white"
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
                <div className="font-semibold text-charcoal-900">Merchandising Support:</div>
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
                1. Quotation Enquiry vs. Confirmed Order
              </h2>
              <p>
                It is fundamental to distinguish between an initial website enquiry and a legally executed production order:
              </p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  <strong>Website Cart / RFQ Stage:</strong> Submitting a quotation request through the platform incurs zero charges and carries no financial obligation. You may cancel, adjust, or withdraw an online enquiry at any time prior to signing a Proforma Invoice without penalty.
                </li>
                <li>
                  <strong>Confirmed Production Stage:</strong> An order becomes confirmed only when both parties sign a formal commercial Proforma Invoice (PI) and the agreed advance deposit or commercial Letter of Credit is established.
                </li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-charcoal-900">
                2. Order Cancellation Parameters
              </h2>
              <p>
                Because wholesale garments are produced according to custom buyer specifications (custom measurements, fabric dye lots, custom hangtags, and private-label packaging), cancellation parameters follow strict industrial stages:
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  <strong>Prior to Raw Material Cutting &amp; Dyeing:</strong> If a cancellation is requested before fabric cutting or custom dyeing has commenced, cancellation may be accepted subject to deducting any incurred non-recoverable sample development or fabric booking charges.
                </li>
                <li>
                  <strong>Post-Cutting &amp; In-Production:</strong> Once fabric has been cut, patterned, or custom-embroidered to the buyer&apos;s size grading charts, cancellations cannot be accepted, and the advance payment is non-refundable.
                </li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-charcoal-900">
                3. Quality Standards &amp; Defect Claims
              </h2>
              <p>
                iQueen Lifestyle adheres to the international <strong>AQL 2.5 (Acceptable Quality Limit)</strong> inspection standard for garment manufacturing. All production runs undergo fabric inspection, in-line stitching quality checks, and final packaging audits prior to container sealing.
              </p>
              <p>
                In the rare event that garments arrive damaged in transit or exhibit manufacturing defects exceeding standard industrial tolerance:
              </p>
              <ol className="list-decimal pl-5 space-y-1.5">
                <li>The buyer must notify our export desk in writing within <strong>7 calendar days</strong> of receiving cargo at the destination warehouse.</li>
                <li>The report must include high-resolution photographic and video documentation clearly displaying the defect, garment SKU, and outer carton shipping labels.</li>
                <li>Our technical quality committee reviews the claim against pre-shipment retention samples within 3 business days.</li>
              </ol>
            </section>

            <section className="space-y-3 p-5 rounded-xl bg-champagne-50/70 border border-gold-300">
              <div className="flex items-center gap-2 text-gold-900 font-bold font-serif text-base">
                <CheckCircle className="w-5 h-5 text-gold-600 shrink-0" />
                4. Resolution: Remanufacture or Credit Note
              </div>
              <p className="text-xs text-charcoal-800 leading-relaxed">
                If a defect claim is validated:
              </p>
              <ul className="list-disc pl-5 space-y-1 text-xs text-charcoal-700">
                <li>We will promptly remanufacture and dispatch replacement pieces in an expedited air shipment at our expense; OR</li>
                <li>Issue an approved commercial credit note applied toward the balance of the order or future production batches.</li>
                <li>Due to the nature of custom B2B manufacturing, generic &ldquo;change of mind&rdquo; returns are not permitted under wholesale export law.</li>
              </ul>
            </section>
          </article>
        </div>
      </div>
    </div>
  );
}
