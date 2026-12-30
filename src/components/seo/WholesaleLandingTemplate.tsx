import React from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Globe, MessageSquare, ShieldCheck } from 'lucide-react';
import { JsonLd } from '@/components/seo/JsonLd';
import { buildBreadcrumbSchema, buildFaqPageSchema } from '@/lib/seo';

export interface LandingSection {
  heading: string;
  body: string[];
  bullets?: string[];
}

export interface WholesaleLandingProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  path: string;
  breadcrumbLabel: string;
  introHeading: string;
  introParagraphs: string[];
  highlights: { title: string; detail: string }[];
  sections: LandingSection[];
  faqs: { q: string; a: string }[];
  relatedLinks: { label: string; href: string }[];
  lang?: string;
  primaryCtaLabel?: string;
  secondaryCtaLabel?: string;
  faqHeading?: string;
  ctaEyebrow?: string;
  ctaHeading?: string;
  ctaSubtext?: string;
  registerCtaLabel?: string;
  whatsappCtaLabel?: string;
}

export function WholesaleLandingTemplate({
  eyebrow,
  title,
  subtitle,
  path,
  breadcrumbLabel,
  introHeading,
  introParagraphs,
  highlights,
  sections,
  faqs,
  relatedLinks,
  lang,
  primaryCtaLabel = 'Browse Wholesale Catalogue',
  secondaryCtaLabel = 'Contact Export Desk',
  faqHeading = 'Frequently Asked Questions',
  ctaEyebrow = 'Combined Cart MOQ: 100 Pieces',
  ctaHeading = 'Start Your Wholesale Sourcing Enquiry',
  ctaSubtext = 'Register as an approved wholesale buyer or message our Surat export team directly at +91 96011 93420.',
  registerCtaLabel = 'Register as Buyer',
  whatsappCtaLabel = 'WhatsApp Quote',
}: WholesaleLandingProps) {
  return (
    <>
      <JsonLd
        data={[
          buildBreadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: breadcrumbLabel, path },
          ]),
          buildFaqPageSchema(faqs),
        ]}
      />
      <div lang={lang} className="space-y-12 sm:space-y-16 pb-16 sm:pb-24">

      {/* Hero Header */}
      <section className="bg-charcoal-950 text-white py-12 sm:py-20 border-b border-charcoal-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <div className="text-[10px] font-bold tracking-widest3 uppercase text-gold-400">
            {eyebrow}
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-bold leading-tight">
            {title}
          </h1>
          <p className="max-w-2xl mx-auto text-xs sm:text-base text-charcoal-300 font-light leading-relaxed">
            {subtitle}
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/catalogue"
              className="w-full sm:w-auto px-7 py-3 bg-gold-500 hover:bg-gold-600 text-charcoal-950 font-semibold text-xs uppercase tracking-widest rounded transition flex items-center justify-center gap-2"
            >
              <span>{primaryCtaLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/contact"
              className="w-full sm:w-auto px-7 py-3 bg-white/10 hover:bg-white/20 text-white font-medium text-xs uppercase tracking-widest rounded border border-white/20 transition text-center"
            >
              {secondaryCtaLabel}
            </Link>
          </div>
        </div>
      </section>

      {/* Core Overview & Verified Highlights */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal-900">
              {introHeading}
            </h2>
            {introParagraphs.map((p, idx) => (
              <p key={idx} className="text-xs sm:text-sm text-charcoal-600 leading-relaxed">
                {p}
              </p>
            ))}
          </div>

          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
            {highlights.map((h) => (
              <div
                key={h.title}
                className="p-4 rounded-xl bg-champagne-50/60 border border-gold-200 space-y-1"
              >
                <div className="flex items-center gap-2 text-xs font-bold text-charcoal-900">
                  <ShieldCheck className="w-4 h-4 text-gold-600 shrink-0" />
                  <span>{h.title}</span>
                </div>
                <p className="text-xs text-charcoal-600 leading-relaxed pl-6">
                  {h.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Deep-Dive Informational Sections */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        {sections.map((sec) => (
          <div
            key={sec.heading}
            className="p-6 rounded-xl bg-white border border-charcoal-200 shadow-xs space-y-3"
          >
            <h2 className="font-serif text-xl font-bold text-charcoal-900">
              {sec.heading}
            </h2>
            {sec.body.map((p, i) => (
              <p key={i} className="text-xs sm:text-sm text-charcoal-600 leading-relaxed">
                {p}
              </p>
            ))}
            {sec.bullets && sec.bullets.length > 0 && (
              <ul className="space-y-2 pt-1">
                {sec.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-2 text-xs text-charcoal-700">
                    <CheckCircle2 className="w-4 h-4 text-gold-600 shrink-0 mt-0.5" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </section>

      {/* FAQs */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal-900 text-center">
          {faqHeading}
        </h2>
        <div className="space-y-3">
          {faqs.map((faq) => (
            <div
              key={faq.q}
              className="p-5 rounded-xl bg-white border border-charcoal-200 space-y-1.5"
            >
              <h3 className="font-serif text-base font-bold text-charcoal-900">
                {faq.q}
              </h3>
              <p className="text-xs sm:text-sm text-charcoal-600 leading-relaxed">
                {faq.a}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA + Related Links */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-6 sm:p-10 rounded-2xl bg-charcoal-900 text-white space-y-6 border border-gold-500/30">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-gold-400">
                <Globe className="w-4 h-4" />
                <span>{ctaEyebrow}</span>
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold">
                {ctaHeading}
              </h2>
              <p className="text-xs text-charcoal-300 max-w-xl">
                {ctaSubtext}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <Link
                href="/register"
                className="px-6 py-3 bg-gold-500 hover:bg-gold-600 text-charcoal-950 font-semibold text-xs uppercase tracking-widest rounded transition text-center"
              >
                {registerCtaLabel}
              </Link>
              <a
                href="https://wa.me/919601193420?text=Hello%20iQueen%20Lifestyle,%20I%20would%20like%20to%20discuss%20a%20wholesale%20order."
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs uppercase tracking-widest rounded transition flex items-center justify-center gap-2"
              >
                <MessageSquare className="w-4 h-4" />
                <span>{whatsappCtaLabel}</span>
              </a>
            </div>
          </div>

          <div className="pt-4 border-t border-charcoal-800 flex flex-wrap gap-3 text-xs">
            {relatedLinks.map((lnk) => (
              <Link
                key={lnk.href}
                href={lnk.href}
                className="px-3 py-1.5 rounded bg-charcoal-800 hover:bg-charcoal-700 text-gold-300 transition"
              >
                {lnk.label}
              </Link>
            ))}
          </div>
        </div>
      </section>
      </div>
    </>
  );
}
