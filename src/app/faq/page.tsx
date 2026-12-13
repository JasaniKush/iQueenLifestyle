import React from 'react';
import Link from 'next/link';
import { JsonLd } from '@/components/seo/JsonLd';
import { buildBreadcrumbSchema, buildFaqPageSchema, buildMetadata } from '@/lib/seo';
import { ArrowLeft, ArrowRight, HelpCircle, Mail, Phone, MessageSquare, Plus } from 'lucide-react';

export const metadata = buildMetadata({
  title: 'Frequently Asked Questions (FAQ) — Wholesale Apparel & Export',
  description:
    'Answers to common questions on wholesale women’s Western wear orders, 100-piece combined cart MOQ, FOB/CIF export shipping, sampling, and private labeling.',
  path: '/faq',
});

export default function FaqPage() {
  const faqs = [
    {
      q: 'What is the Minimum Order Quantity (MOQ) for wholesale orders?',
      a: 'Our wholesale MOQ is 100 pieces for the combined order total. Unlike traditional factories that demand 50+ pieces per design, you can mix and match any combination of products, colours, and sizes to reach 100 pieces.',
    },
    {
      q: 'Can I request specific colours, sizes, or custom assortments for a product?',
      a: 'Yes. Available sizes and colours are displayed on every product page, and you can select your total quantity directly or click WhatsApp Quote (+91 96011 93420) to confirm custom size ratios, colour distributions, and export packaging with our team.',
    },
    {
      q: 'Does submitting a website enquiry charge my card or commit me to pay?',
      a: 'No. Submitting an enquiry through our cart is a Request for Quotation (RFQ). It carries zero financial charge and no binding commitment. Our export merchandising team reviews your request and prepares an official Proforma Invoice with exact FOB/CIF pricing for your approval.',
    },
    {
      q: 'Do you offer private labeling, custom hangtags, and custom branding?',
      a: 'Yes. For confirmed wholesale production runs, we provide complete OEM/ODM private-label services, including woven neck labels, care labels, custom branded hangtags, engraved hardware, and branded packaging cartons.',
    },
    {
      q: 'What shipping terms (Incoterms) do you support?',
      a: 'We support FOB (Free on Board from Indian departure ports), CIF (Cost, Insurance & Freight to your destination sea/air port), and EXW (Ex-Works Surat). We also arrange express air freight for sample batches.',
    },
    {
      q: 'Where is your manufacturing facility located?',
      a: 'Our headquarters and export production facility is located at U- 22-23, Upper Floor, Kuberji World, Surat - Kadodara Rd, Saroli, Surat, Gujarat 395010, India.',
    },
    {
      q: 'Why do I need to register and await approval to view detailed specifications?',
      a: 'To protect our international brand clients and proprietary garment tech-packs, complete measurement charts, size grading tables, and bulk quotation submission are restricted to verified commercial buyers, boutiques, and apparel distributors.',
    },
    {
      q: 'How long does buyer account approval take?',
      a: 'Our trade desk reviews applications within 24 business hours. If you require expedited verification, you can contact our export desk directly on WhatsApp at +91 96011 93420.',
    },
    {
      q: 'What are typical production lead times for wholesale bulk orders?',
      a: 'Standard wholesale production runs generally take between 3 to 6 weeks depending on style complexity, embroidery, and fabric availability. Exact timelines are mutually confirmed on your official Proforma Invoice.',
    },
    {
      q: 'Can I order pre-production samples before committing to a 100-piece run?',
      a: 'Yes. Once an initial RFQ and commercial framework are established, our merchandising team can prepare and courier counter-samples and fit samples via international air express for physical inspection.',
    },
    {
      q: 'Where can boutiques buy wholesale women’s western wear directly from a manufacturer in India?',
      a: 'Boutique owners, online fashion stores, and retail buyers can source directly from iQueen Lifestyle in Surat, Gujarat via our online wholesale catalogue, mixing dresses, co-ord sets, tops, shirts, jumpsuits, outerwear, and skirts & trousers to reach the 100-piece combined cart MOQ.',
    },
    {
      q: 'Who supplies co-ord sets, western dresses, and tops in bulk from Surat for international export?',
      a: 'iQueen Lifestyle manufactures and exports women’s co-ord sets, western dresses, tailored tops, shirts, jumpsuits, and outerwear directly from Surat, Gujarat to buyers in the UAE, UK, USA, Saudi Arabia, Australia, Canada, and Europe.',
    },
    {
      q: 'What fabrics are available across iQueen Lifestyle’s wholesale women’s Western wear catalogue?',
      a: 'Our Surat production lines work with Duchess Satin, Premium Viscose, Crinkle Georgette, Heavyweight Crepe, European Linen blends, Rib Cotton, and Poplin weaves—selected for drape, colourfastness, and export durability.',
    },
  ];

  return (
    <>
      <JsonLd
        data={[
          buildFaqPageSchema(faqs),
          buildBreadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'FAQ', path: '/faq' },
          ]),
        ]}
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
            Support &amp; Guidance
          </div>
          <h1 className="font-serif text-4xl sm:text-6xl font-bold">
            Frequently Asked Questions
          </h1>
          <p className="max-w-xl mx-auto text-xs sm:text-sm text-charcoal-300 font-light leading-relaxed">
            Everything you need to know about our combined cart MOQ, private labeling, international freight, and wholesale ordering.
          </p>
        </div>
      </section>

      {/* FAQ Grid */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="p-6 rounded-xl bg-white border border-charcoal-200 shadow-xs space-y-2 hover:border-gold-300 transition"
            >
              <h2 className="font-serif text-base sm:text-lg font-bold text-charcoal-900 flex items-start gap-3">
                <span className="font-mono text-gold-600 font-normal shrink-0">
                  {idx + 1 < 10 ? `0${idx + 1}` : idx + 1}.
                </span>
                <span>{faq.q}</span>
              </h2>
              <p className="text-xs sm:text-sm text-charcoal-600 leading-relaxed pl-8">
                {faq.a}
              </p>
            </div>
          ))}
        </div>

        {/* Contact Assistance Box */}
        <div className="p-8 rounded-2xl bg-champagne-50/70 border border-gold-300 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center sm:text-left">
            <h4 className="font-serif text-lg font-bold text-charcoal-900">
              Have a specific sourcing requirement?
            </h4>
            <p className="text-xs text-charcoal-600">
              Our export directors are available Monday to Saturday for live consultation.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href="https://wa.me/919601193420?text=Hello%20iQueen%20Lifestyle,%20I%20have%20a%20question%20regarding%20wholesale%20ordering."
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-xs font-semibold uppercase tracking-wider flex items-center gap-2 transition"
            >
              <MessageSquare className="w-4 h-4" />
              <span>WhatsApp Us</span>
            </a>
            <Link
              href="/contact"
              className="px-5 py-2.5 bg-charcoal-900 hover:bg-gold-600 text-white rounded text-xs font-semibold uppercase tracking-wider transition"
            >
              Contact Desk
            </Link>
          </div>
        </div>
      </div>
      </div>
    </>
  );
}
