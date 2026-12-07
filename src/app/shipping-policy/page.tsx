import React from 'react';
import Link from 'next/link';
import { buildMetadata } from '@/lib/seo';
import { ArrowLeft, Mail, Phone, Truck, Globe, Clock, ShieldCheck, AlertTriangle } from 'lucide-react';

export const metadata = buildMetadata({
  title: 'Shipping and Delivery Policy',
  description: 'International wholesale export shipping, logistics arrangements, Incoterms, and dispatch timelines for iQueen Lifestyle.',
  path: '/shipping-policy',
});

export default function ShippingPolicyPage() {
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
              Export Logistics
            </span>
            <span className="text-charcoal-600">•</span>
            <span className="text-[10px] text-charcoal-400 font-mono">
              Effective Date: November 2026
            </span>
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold">
            Shipping &amp; Delivery Policy
          </h1>
          <p className="max-w-2xl text-xs sm:text-sm text-charcoal-300 font-light leading-relaxed">
            Commercial shipping mechanisms, international delivery timelines, Incoterms options, and freight handling for global B2B wholesale buyers.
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
                  className="block px-3 py-2 rounded font-semibold bg-charcoal-900 text-white"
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
                <div className="font-semibold text-charcoal-900">Freight &amp; Cargo Desk:</div>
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
                1. Wholesale Export Framework
              </h2>
              <p>
                As an international apparel manufacturer based in Surat, Gujarat, India, iQueen Lifestyle organizes freight dispatch for confirmed wholesale orders according to internationally recognized standard Incoterms (Incoterms 2020).
              </p>
              <p>
                Unlike retail consumer e-commerce where individual parcels are shipped by postal courier, our commercial wholesale shipments are consolidated into export cartons, palletized, or packed into standard ocean containers (FCL / LCL) or air cargo shipments.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-charcoal-900">
                2. Available Shipping Arrangements (Incoterms)
              </h2>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  <strong>FOB (Free on Board — Indian Ports):</strong> iQueen Lifestyle handles inland transport from our Surat facility, export packing, Indian customs clearance, and delivery on board the nominated vessel or air carrier at designated departure hubs (e.g. Hazira Port, JNPT Mumbai, or international air hubs). The buyer arranges and pays ocean/air freight and import clearance.
                </li>
                <li>
                  <strong>CIF (Cost, Insurance, and Freight):</strong> iQueen Lifestyle books and pays international freight transport and maritime insurance to the buyer&apos;s nominated destination port of discharge. The buyer remains responsible for import customs duties, port handling, and inland transport at destination.
                </li>
                <li>
                  <strong>EXW (Ex-Works — Surat Factory):</strong> Available for buyers who operate their own dedicated consolidated freight forwarder network in India.
                </li>
                <li>
                  <strong>Air Freight Express / Courier:</strong> Utilized for counter-sample batches, pre-production samples (PPS), and urgent capsule deliveries via international air carriers (e.g. DHL, FedEx, standard air cargo).
                </li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-charcoal-900">
                3. Production &amp; Dispatch Timelines
              </h2>
              <p>
                Because wholesale apparel is produced to order following quality control and packaging specifications, lead times depend upon production volume and fabric readiness:
              </p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  <strong>Sample Approvals:</strong> Counter-samples and fit samples are typically dispatched within 7 to 14 business days following tech-pack confirmation.
                </li>
                <li>
                  <strong>Bulk Production:</strong> Standard wholesale production runs (starting from our 100-piece combined cart MOQ up to container volumes) generally require between 3 to 6 weeks from confirmed proforma invoice deposit and fabric approval, depending upon garment complexity and embroidery requirements.
                </li>
                <li>
                  <strong>Exact Schedules:</strong> The binding dispatch date is mutually agreed upon and formally recorded on your specific Proforma Invoice.
                </li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-charcoal-900">
                4. Shipment Tracking &amp; Export Documentation
              </h2>
              <p>
                Upon dispatch from the departure terminal or port, our logistics team provides full documentary proof and tracking references:
              </p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>Air Waybill (AWB) or Ocean Bill of Lading (B/L) tracking reference.</li>
                <li>Commercial Invoice with itemized HSN codes.</li>
                <li>Detailed Packing List (gross/net weight, carton dimensions, variant breakdown).</li>
                <li>Certificate of Origin (CoO) where required for customs clearance.</li>
              </ul>
            </section>

            <section className="space-y-3 p-5 rounded-xl bg-amber-50/70 border border-amber-300">
              <h2 className="flex items-center gap-2 text-amber-900 font-bold font-serif text-base">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
                5. Customs Duties, Taxes &amp; Force Majeure Delays
              </h2>
              <p className="text-xs text-charcoal-800 leading-relaxed">
                Unless explicitly agreed under Delivered Duty Paid (DDP) terms, the buyer is solely responsible for destination import tariffs, value-added taxes (VAT/GST), and local customs duties assessed in their country.
              </p>
              <p className="text-xs text-charcoal-800 leading-relaxed">
                iQueen Lifestyle is not responsible for transit delays resulting from destination port congestion, carrier vessel schedule modifications, customs inspections, trade embargoes, or weather events beyond reasonable operational control.
              </p>
            </section>
          </article>
        </div>
      </div>
    </div>
  );
}
