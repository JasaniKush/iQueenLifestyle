import React from 'react';
import Link from 'next/link';
import { buildMetadata } from '@/lib/seo';
import { ArrowLeft, Mail, Phone, Cookie, ShieldCheck, CheckCircle2 } from 'lucide-react';

export const metadata = buildMetadata({
  title: 'Cookie Policy',
  description: 'Cookie and local storage policy for iQueen Lifestyle. Learn about our essential authentication cookies and cart persistence.',
  path: '/cookie-policy',
});

export default function CookiePolicyPage() {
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
              Technical Compliance
            </span>
            <span className="text-charcoal-600">•</span>
            <span className="text-[10px] text-charcoal-400 font-mono">
              Effective Date: November 2026
            </span>
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold">
            Cookie Policy
          </h1>
          <p className="max-w-2xl text-xs sm:text-sm text-charcoal-300 font-light leading-relaxed">
            Transparent disclosure of cookies and client storage mechanisms utilized across the iQueen Lifestyle B2B wholesale platform.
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
                  className="block px-3 py-2 rounded text-charcoal-600 hover:bg-charcoal-100 transition"
                >
                  Cancellation and Refund Policy
                </Link>
                <Link
                  href="/cookie-policy"
                  className="block px-3 py-2 rounded font-semibold bg-charcoal-900 text-white"
                >
                  Cookie Policy
                </Link>
              </nav>

              <div className="pt-4 border-t border-charcoal-200/80 text-[11px] text-charcoal-600 space-y-2">
                <div className="font-semibold text-charcoal-900">Technical Support:</div>
                <div className="flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-gold-600 shrink-0" />
                  <a href="mailto:export@iqueenlifestyle.com" className="hover:text-gold-700 font-mono">
                    export@iqueenlifestyle.com
                  </a>
                </div>
              </div>
            </div>
          </aside>

          {/* Legal Prose */}
          <article className="lg:col-span-8 space-y-8 text-xs sm:text-sm text-charcoal-700 leading-relaxed">
            <section className="space-y-3">
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-charcoal-900">
                1. What Are Cookies?
              </h2>
              <p>
                Cookies are compact data files placed on your computer or mobile device by websites that you visit. They are widely utilized by online software to enable core functional operations, maintain secure user sessions, and provide structured technical navigation.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-charcoal-900">
                2. Cookies &amp; Storage Deployed on Our Platform
              </h2>
              <p>
                iQueen Lifestyle maintains a minimal, privacy-centric technical posture. We utilize strictly necessary session identifiers and local browser storage required for B2B wholesale quotation operations:
              </p>

              <div className="space-y-3">
                <div className="p-4 rounded-lg bg-white border border-charcoal-200 shadow-xs space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-charcoal-900 text-xs">iqueen_session</span>
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-semibold uppercase">Strictly Essential</span>
                  </div>
                  <p className="text-xs text-charcoal-600">
                    <strong>Type:</strong> HTTP-Only, Secure, SameSite Cookie.<br />
                    <strong>Purpose:</strong> Stores your authenticated buyer or administrator session token securely on the server side to maintain your logged-in state without exposing credentials to client-side scripts.
                  </p>
                </div>

                <div className="p-4 rounded-lg bg-white border border-charcoal-200 shadow-xs space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-charcoal-900 text-xs">iqueen_rfq_cart</span>
                    <span className="text-[10px] bg-gold-100 text-gold-900 px-2 py-0.5 rounded font-semibold uppercase">Local Storage</span>
                  </div>
                  <p className="text-xs text-charcoal-600">
                    <strong>Type:</strong> Browser Client-Side Storage (<code className="text-[11px] font-mono">localStorage</code>).<br />
                    <strong>Purpose:</strong> Temporarily preserves your selected garment styles, colour variants, and quantities so your wholesale cart is not erased if you navigate between catalogue items or register for a buyer account.
                  </p>
                </div>
              </div>
            </section>

            <section className="space-y-3 p-5 rounded-xl bg-champagne-50/70 border border-gold-300">
              <div className="flex items-center gap-2 text-gold-900 font-bold font-serif text-base">
                <ShieldCheck className="w-5 h-5 text-gold-600 shrink-0" />
                3. No Third-Party Advertising Trackers
              </div>
              <p className="text-xs text-charcoal-800 leading-relaxed">
                As a B2B wholesale platform, we do not deploy invasive third-party ad retargeting pixels, behavioral tracking networks, or commercial ad network cookies on iqueenlifestyle.com. Your browsing activity is never sold or utilized for third-party commercial profiling.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-charcoal-900">
                4. Managing &amp; Disabling Cookies
              </h2>
              <p>
                Most modern browsers allow you to inspect, control, and delete cookies through your browser settings. Please note that blocking or disabling essential session cookies (<code className="text-xs font-mono">iqueen_session</code>) will prevent you from accessing authenticated buyer portals and submitting wholesale RFQs.
              </p>
            </section>
          </article>
        </div>
      </div>
    </div>
  );
}
