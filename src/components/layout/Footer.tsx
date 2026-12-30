import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Mail, Phone, MapPin, Globe, Award, ShieldCheck, Truck, ArrowRight, Instagram, Facebook } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-charcoal-950 text-white border-t border-charcoal-800 pb-[calc(64px+env(safe-area-inset-bottom))] lg:pb-0">
      {/* Brand & Value Props Bar */}
      <div className="border-b border-charcoal-800/80 bg-charcoal-900/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start gap-3">
              <div className="p-2.5 rounded-full bg-charcoal-800 text-gold-400 shrink-0">
                <Globe className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-charcoal-100">
                  Global B2B Export
                </h4>
                <p className="text-[11px] text-charcoal-400">
                  Supplying boutique brands &amp; retail chains worldwide
                </p>
              </div>
            </div>

            <div className="flex items-center justify-center sm:justify-start gap-3">
              <div className="p-2.5 rounded-full bg-charcoal-800 text-gold-400 shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-charcoal-100">
                  AQL 2.5 Quality Standard
                </h4>
                <p className="text-[11px] text-charcoal-400">
                  Multi-stage fabric &amp; stitching inspection
                </p>
              </div>
            </div>

            <div className="flex items-center justify-center sm:justify-start gap-3">
              <div className="p-2.5 rounded-full bg-charcoal-800 text-gold-400 shrink-0">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-charcoal-100">
                  Combined Cart MOQ: 100 Pcs
                </h4>
                <p className="text-[11px] text-charcoal-400">
                  Mix &amp; match styles, designs, colours &amp; sizes
                </p>
              </div>
            </div>

            <div className="flex items-center justify-center sm:justify-start gap-3">
              <div className="p-2.5 rounded-full bg-charcoal-800 text-gold-400 shrink-0">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-charcoal-100">
                  FOB &amp; CIF Shipping
                </h4>
                <p className="text-[11px] text-charcoal-400">
                  Consolidated container &amp; international air freight
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Brand Info & Summary */}
          <div className="lg:col-span-4 space-y-4">
            <Link href="/" className="inline-block">
              <Image
                src="/iqueen-footer-logo-dark-removebg-preview.png"
                alt="iQueen Lifestyle — Fashion Export Global"
                width={892}
                height={280}
                className="h-14 sm:h-16 w-auto object-contain"
              />
            </Link>
            <p className="text-xs tracking-widest uppercase font-semibold text-gold-400">
              Fashion Beyond Borders.
            </p>
            <p className="text-xs text-charcoal-400 leading-relaxed max-w-sm">
              Premier manufacturer, bulk supplier, and international exporter of women&apos;s Western wear based in Surat, Gujarat. Supplying high-grade boutique apparel, evening dresses, tailored suits, and resort collections to international buyers.
            </p>
            <div className="pt-2 space-y-3">
              <span className="text-[11px] font-mono text-charcoal-400 bg-charcoal-900 border border-charcoal-800 px-2.5 py-1 rounded inline-block">
                B2B Wholesale Trade &bull; Minimum Order: 100 Pcs Combined Cart
              </span>
              <div className="flex items-center gap-3 pt-1">
                <a
                  href="https://www.instagram.com/iqueen_lifestyle_/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="iQueen Lifestyle on Instagram"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-charcoal-900 hover:bg-charcoal-800 border border-charcoal-800 hover:border-gold-500/50 text-charcoal-300 hover:text-gold-300 text-[11px] font-medium transition"
                >
                  <Instagram className="w-3.5 h-3.5 text-gold-400" />
                  <span>Instagram</span>
                </a>
                <a
                  href="https://www.facebook.com/share/1CUZkWNRPB/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="iQueen Lifestyle on Facebook"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-charcoal-900 hover:bg-charcoal-800 border border-charcoal-800 hover:border-gold-500/50 text-charcoal-300 hover:text-gold-300 text-[11px] font-medium transition"
                >
                  <Facebook className="w-3.5 h-3.5 text-gold-400" />
                  <span>Facebook</span>
                </a>
              </div>
            </div>
          </div>

          {/* Col 1: Company */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-gold-400">
              Company
            </h4>
            <ul className="space-y-2 text-xs text-charcoal-300">
              <li>
                <Link href="/about" className="hover:text-gold-300 transition">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/manufacturing" className="hover:text-gold-300 transition">
                  Our Manufacturing
                </Link>
              </li>
              <li>
                <Link href="/collections" className="hover:text-gold-300 transition">
                  Our Collections
                </Link>
              </li>
              <li>
                <Link href="/catalogue" className="hover:text-gold-300 transition">
                  Wholesale Catalogue
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-gold-300 transition">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 2: Wholesale & Export */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-gold-400">
              Wholesale &amp; Export
            </h4>
            <ul className="space-y-2 text-xs text-charcoal-300">
              <li>
                <Link href="/how-to-order" className="hover:text-gold-300 transition">
                  How to Order
                </Link>
              </li>
              <li>
                <Link href="/wholesale-moq" className="hover:text-gold-300 transition">
                  Wholesale MOQ
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-gold-300 transition">
                  Frequently Asked Questions
                </Link>
              </li>
              <li>
                <Link href="/womens-western-wear-manufacturer-india" className="hover:text-gold-300 transition">
                  Western Wear Manufacturer
                </Link>
              </li>
              <li>
                <Link href="/womens-clothing-wholesale-supplier" className="hover:text-gold-300 transition">
                  Clothing Wholesale Supplier
                </Link>
              </li>
              <li>
                <Link href="/womens-apparel-exporter-india" className="hover:text-gold-300 transition">
                  Apparel Exporter India
                </Link>
              </li>
              <li>
                <Link href="/wholesale-clothing-for-boutiques" className="hover:text-gold-300 transition">
                  Boutique Wholesale Supply
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Legal */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-gold-400">
              Legal
            </h4>
            <ul className="space-y-2 text-xs text-charcoal-300">
              <li>
                <Link href="/privacy-policy" className="hover:text-gold-300 transition">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms-and-conditions" className="hover:text-gold-300 transition">
                  Terms and Conditions
                </Link>
              </li>
              <li>
                <Link href="/shipping-policy" className="hover:text-gold-300 transition">
                  Shipping and Delivery Policy
                </Link>
              </li>
              <li>
                <Link href="/refund-policy" className="hover:text-gold-300 transition">
                  Cancellation and Refund Policy
                </Link>
              </li>
              <li>
                <Link href="/cookie-policy" className="hover:text-gold-300 transition">
                  Cookie Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Contact Information */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-gold-400">
              Contact Information
            </h4>
            <div className="text-xs text-charcoal-300 space-y-2.5">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-gold-500 shrink-0 mt-0.5" />
                <a
                  href="https://maps.google.com/?q=U-+22-23,+Upper+Floor,+Kuberji+World,+Surat+-+Kadodara+Rd,+Saroli,+Surat,+Gujarat+395010"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-gold-300 transition text-[11px] leading-relaxed"
                  title="Open location in Google Maps"
                >
                  U- 22-23, Upper Floor, Kuberji World, Surat - Kadodara Rd, Saroli, Surat, Gujarat 395010
                </a>
              </div>

              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-gold-500 shrink-0" />
                <a
                  href="mailto:export@iqueenlifestyle.com"
                  className="hover:text-gold-300 transition font-mono text-[11px]"
                  title="Email Export Desk"
                >
                  export@iqueenlifestyle.com
                </a>
              </div>

              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-gold-500 shrink-0" />
                <a
                  href="tel:+919601193420"
                  className="hover:text-gold-300 transition font-mono text-[11px]"
                  title="Call Export Desk"
                >
                  +91 96011 93420
                </a>
              </div>

              <div className="pt-1">
                <a
                  href="https://wa.me/919601193420?text=Hello%20iQueen%20Lifestyle%20Export%20Desk,%20I%20would%20like%20to%20inquire%20about%20wholesale%20manufacturing."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-emerald-700/80 hover:bg-emerald-600 text-white text-[11px] font-semibold transition"
                  title="Direct WhatsApp Export Consultation"
                >
                  <span>WhatsApp: +91 96011 93420</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* International Markets (Crawlable Hub Links) */}
        <div className="mt-10 pt-6 border-t border-charcoal-800/70 flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-2 text-[11px] text-charcoal-400">
          <span className="uppercase tracking-wider text-gold-400 font-semibold text-[10px]">
            Export Markets:
          </span>
          <Link href="/uk/womens-clothing-wholesale" className="hover:text-gold-300 transition">
            UK Wholesale
          </Link>
          <span>&bull;</span>
          <Link href="/uae/womens-clothing-wholesale" className="hover:text-gold-300 transition">
            UAE &amp; Dubai Wholesale
          </Link>
          <span>&bull;</span>
          <Link href="/de/damenmode-grosshandel" className="hover:text-gold-300 transition">
            Germany (Damenmode Großhandel)
          </Link>
          <span>&bull;</span>
          <Link href="/au/womens-clothing-wholesale" className="hover:text-gold-300 transition">
            Australia Wholesale
          </Link>
          <span>&bull;</span>
          <Link href="/ca/womens-clothing-wholesale" className="hover:text-gold-300 transition">
            Canada Wholesale
          </Link>
          <span>&bull;</span>
          <Link href="/us/womens-clothing-wholesale" className="hover:text-gold-300 transition">
            USA Wholesale
          </Link>
        </div>

        {/* Bottom Copyright & Quick Legal Navigation */}
        <div className="mt-6 pt-6 border-t border-charcoal-800 text-[11px] text-charcoal-400 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            &copy; {new Date().getFullYear()} iQueen Lifestyle. All rights reserved. Registered in Surat, Gujarat, India.
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4 text-charcoal-400">
            <Link href="/privacy-policy" className="hover:text-gold-300 transition">
              Privacy Policy
            </Link>
            <span>&bull;</span>
            <Link href="/terms-and-conditions" className="hover:text-gold-300 transition">
              Terms &amp; Conditions
            </Link>
            <span>&bull;</span>
            <Link href="/shipping-policy" className="hover:text-gold-300 transition">
              Shipping Policy
            </Link>
            <span>&bull;</span>
            <Link href="/refund-policy" className="hover:text-gold-300 transition">
              Refund Policy
            </Link>
            <span>&bull;</span>
            <Link href="/cookie-policy" className="hover:text-gold-300 transition">
              Cookie Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
