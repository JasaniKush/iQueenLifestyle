import React from 'react';
import Link from 'next/link';
import { Mail, Phone, MapPin, Globe, Award, ShieldCheck, Truck } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-charcoal-950 text-white border-t border-charcoal-800">
      {/* Brand & Value Props Bar */}
      <div className="border-b border-charcoal-800/80 bg-charcoal-900/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-3">
              <div className="p-2.5 rounded-full bg-charcoal-800 text-gold-400">
                <Globe className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-charcoal-100">
                  Global Export
                </h4>
                <p className="text-[11px] text-charcoal-400">
                  Exporting to 24+ countries worldwide
                </p>
              </div>
            </div>

            <div className="flex items-center justify-center md:justify-start gap-3">
              <div className="p-2.5 rounded-full bg-charcoal-800 text-gold-400">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-charcoal-100">
                  Precision Craftsmanship
                </h4>
                <p className="text-[11px] text-charcoal-400">
                  AQL 2.5 rigorous export inspection
                </p>
              </div>
            </div>

            <div className="flex items-center justify-center md:justify-start gap-3">
              <div className="p-2.5 rounded-full bg-charcoal-800 text-gold-400">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-charcoal-100">
                  Private Label OEM / ODM
                </h4>
                <p className="text-[11px] text-charcoal-400">
                  Custom branding, hangtags & hardware
                </p>
              </div>
            </div>

            <div className="flex items-center justify-center md:justify-start gap-3">
              <div className="p-2.5 rounded-full bg-charcoal-800 text-gold-400">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-charcoal-100">
                  FOB / CIF Logistics
                </h4>
                <p className="text-[11px] text-charcoal-400">
                  Mumbai port container and air shipping
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-10">
          {/* Col 1: Brand Info */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-2">
              <span className="font-serif text-3xl font-bold tracking-widest text-white">
                iQUEEN
              </span>
              <span className="text-[10px] tracking-widest font-mono font-semibold px-1.5 py-0.5 rounded bg-gold-500/20 text-gold-300 border border-gold-500/30">
                LIFESTYLE
              </span>
            </div>
            <p className="text-xs tracking-widest uppercase font-semibold text-gold-400">
              Fashion Beyond Borders.
            </p>
            <p className="text-xs text-charcoal-400 leading-relaxed max-w-sm">
              Premier manufacturer, bulk supplier, and international exporter of women&apos;s Western wear. We supply high-grade boutique apparel, evening dresses, tailored suits, and resort collections to international department stores and e-commerce labels.
            </p>
            <div className="pt-2 text-xs text-charcoal-400 space-y-2">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-gold-500 flex-shrink-0 mt-0.5" />
                <span>Plot 42, Apparel Export Zone, Phase II, Mumbai - 400096, India</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-gold-500 flex-shrink-0" />
                <span>wholesale@iqueenlifestyle.com</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-gold-500 flex-shrink-0" />
                <span>+91 98200 12345 (Direct Export Desk)</span>
              </div>
            </div>
          </div>

          {/* Col 2: Garment Categories */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-gold-400">
              Western Wear Lines
            </h4>
            <ul className="space-y-2 text-xs text-charcoal-300">
              <li>
                <Link href="/catalogue?category=Dresses" className="hover:text-gold-300 transition">
                  Cocktail & Evening Dresses
                </Link>
              </li>
              <li>
                <Link href="/catalogue?category=Co-ord%20Sets" className="hover:text-gold-300 transition">
                  Linen & Suiting Co-ord Sets
                </Link>
              </li>
              <li>
                <Link href="/catalogue?category=Tops%20%26%20Blouses" className="hover:text-gold-300 transition">
                  Organza & Silk-Blend Tops
                </Link>
              </li>
              <li>
                <Link href="/catalogue?category=Jumpsuits" className="hover:text-gold-300 transition">
                  Crepe Jumpsuits & Rompers
                </Link>
              </li>
              <li>
                <Link href="/catalogue?category=Outerwear" className="hover:text-gold-300 transition">
                  Tailored Blazers & Trench Coats
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Wholesale & Exporters */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-gold-400">
              Wholesale Portal
            </h4>
            <ul className="space-y-2 text-xs text-charcoal-300">
              <li>
                <Link href="/register" className="hover:text-gold-300 transition">
                  Apply for Wholesale Account
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-gold-300 transition">
                  Approved Buyer Login
                </Link>
              </li>
              <li>
                <Link href="/collections" className="hover:text-gold-300 transition">
                  Seasonal Lookbooks
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-gold-300 transition">
                  Factory & Quality Audits
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-gold-300 transition">
                  Request Factory Tour
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: International Compliance */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-gold-400">
              Export Compliance
            </h4>
            <p className="text-[11px] text-charcoal-400 leading-relaxed">
              All production batches comply with REACH (Europe), CPSIA (USA), and OEKO-TEX Standard 100 chemical safety norms.
            </p>
            <div className="pt-2">
              <span className="text-[10px] text-charcoal-400 font-mono block">
                EXPORT CODE: IEC-0309182390
              </span>
              <span className="text-[10px] text-charcoal-400 font-mono block">
                PORT OF LOADING: JNPT / BOM AIR
              </span>
            </div>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="mt-12 pt-6 border-t border-charcoal-800 text-[11px] text-charcoal-500 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            &copy; {new Date().getFullYear()} iQueen Lifestyle Private Limited. All international rights reserved.
          </div>
          <div className="flex items-center gap-6">
            <span className="text-gold-500/80">Quotation-Based B2B Trade Only</span>
            <span className="text-charcoal-600">|</span>
            <Link href="/about" className="hover:text-charcoal-300 transition">
              Export Terms & Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
