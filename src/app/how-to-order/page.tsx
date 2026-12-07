import React from 'react';
import Link from 'next/link';
import { JsonLd } from '@/components/seo/JsonLd';
import { buildBreadcrumbSchema, buildMetadata } from '@/lib/seo';
import { ArrowLeft, ArrowRight, ShoppingBag, CheckCircle2, FileText, Send, Truck, ShieldCheck, Sparkles } from 'lucide-react';

export const metadata = buildMetadata({
  title: 'How to Order Wholesale Western Wear',
  description:
    'Step-by-step wholesale ordering guide for international boutique buyers and retail chains sourcing women’s Western wear from iQueen Lifestyle.',
  path: '/how-to-order',
});

export default function HowToOrderPage() {
  const steps = [
    {
      num: '01',
      title: 'Browse Digital Catalogue & Select Silhouettes',
      desc: 'Explore our latest Western wear drops including evening dresses, tailored suits, co-ord sets, and resort collections. Open any product to view genuine garment photography, fabric compositions, and extracted colour variants.',
      icon: ShoppingBag,
    },
    {
      num: '02',
      title: 'Select Total Quantity & Request Customisations',
      desc: 'Review available sizes and colours on each product page, choose quick preset quantities (50, 100, 150, 200) or enter any custom whole number, and connect via WhatsApp Quote if you need custom size or colour distributions.',
      icon: Sparkles,
    },
    {
      num: '03',
      title: 'Combine Styles to Reach the 100-Piece MOQ',
      desc: 'Unlike traditional factories that enforce 50+ pieces per design, our Wholesale MOQ is 100 pieces for the entire combined order. Mix and match different designs, colours, and sizes to reach 100 pieces.',
      icon: CheckCircle2,
    },
    {
      num: '04',
      title: 'Submit Wholesale Request for Quotation (RFQ)',
      desc: 'Review your cart summary, indicate your destination port or country, and add optional custom labeling notes. Submitting an RFQ is free and incurs zero payment charge.',
      icon: Send,
    },
    {
      num: '05',
      title: 'Receive Proforma Invoice with FOB/CIF Pricing',
      desc: 'Within 24 business hours, our dedicated international merchandiser prepares a formal Proforma Invoice with confirmed unit rates, fabric lead times, packing specs, and freight estimates.',
      icon: FileText,
    },
    {
      num: '06',
      title: 'Production, Inspection & Global Dispatch',
      desc: 'Upon commercial confirmation, manufacturing commences with strict AQL 2.5 quality control. Finished goods are consolidated and dispatched via ocean container or air cargo with full tracking.',
      icon: Truck,
    },
  ];

  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'How to Order', path: '/how-to-order' },
        ])}
      />
      <div className="space-y-10 sm:space-y-16 pb-14 sm:pb-24">
      {/* Header */}
      <section className="bg-charcoal-950 text-white py-10 sm:py-20 border-b border-charcoal-800 text-center space-y-4">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-charcoal-400 hover:text-gold-400 transition mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
          </Link>
          <div className="text-[10px] font-bold tracking-widest3 uppercase text-gold-400">
            Wholesale Ordering Guide
          </div>
          <h1 className="font-serif text-4xl sm:text-6xl font-bold">
            How to Place a Wholesale Order
          </h1>
          <p className="max-w-xl mx-auto text-xs sm:text-sm text-charcoal-300 font-light leading-relaxed">
            A seamless commercial process tailored for international retail buyers, multi-door boutiques, and global e-commerce fashion labels.
          </p>
        </div>
      </section>

      {/* Steps Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {steps.map((st) => {
            const Icon = st.icon;
            return (
              <div
                key={st.num}
                className="p-8 rounded-xl bg-white border border-charcoal-200 shadow-luxury space-y-4 relative flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-2xl font-bold text-gold-600">
                      {st.num}
                    </span>
                    <div className="p-2.5 rounded-full bg-champagne-100 text-gold-800">
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>
                  <h3 className="font-serif text-lg font-bold text-charcoal-900 leading-snug">
                    {st.title}
                  </h3>
                  <p className="text-xs text-charcoal-600 leading-relaxed">
                    {st.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Call to Action */}
        <div className="p-10 rounded-2xl bg-charcoal-900 text-white text-center space-y-6 max-w-4xl mx-auto">
          <div className="space-y-2">
            <span className="text-[10px] font-bold tracking-widest2 uppercase text-gold-400">
              Ready to Source?
            </span>
            <h2 className="font-serif text-3xl font-bold">
              Start building your wholesale cart today.
            </h2>
            <p className="text-xs text-charcoal-300 max-w-md mx-auto">
              Browse our live collection, combine your favorite styles, and request your custom FOB/CIF quotation in minutes.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <Link
              href="/catalogue"
              className="px-8 py-3.5 bg-gold-500 hover:bg-gold-600 text-charcoal-950 font-bold text-xs uppercase tracking-wider rounded transition flex items-center gap-2"
            >
              <span>Explore Catalogue</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/register"
              className="px-8 py-3.5 bg-charcoal-800 hover:bg-charcoal-700 text-white font-semibold text-xs uppercase tracking-wider rounded transition"
            >
              Register as Wholesale Buyer
            </Link>
          </div>
        </div>
      </div>
      </div>
    </>
  );
}
