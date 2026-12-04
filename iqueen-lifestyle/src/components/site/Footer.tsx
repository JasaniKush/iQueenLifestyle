import Link from "next/link";
import { navLinks, site, whatsappLink } from "@/lib/site";
import { Logo } from "./Logo";
import { Container } from "@/components/ui/Section";

export function Footer() {
  const wa = whatsappLink();
  return (
    <footer className="mt-auto bg-charcoal text-white/80">
      <Container className="grid gap-12 py-16 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo light />
          <p className="mt-5 text-sm italic text-gold-light">{site.tagline}</p>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/60">{site.description}</p>
        </div>

        <div>
          <h3 className="font-sans text-xs font-medium uppercase tracking-[0.22em] text-white">Company</h3>
          <ul className="mt-5 space-y-3 text-sm">
            {navLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="transition-colors hover:text-gold-light">
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/register" className="transition-colors hover:text-gold-light">
                Wholesale registration
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-sans text-xs font-medium uppercase tracking-[0.22em] text-white">Contact</h3>
          <ul className="mt-5 space-y-3 text-sm">
            {site.address && <li className="whitespace-pre-line">{site.address}</li>}
            {site.email && (
              <li>
                <a href={`mailto:${site.email}`} className="hover:text-gold-light">
                  {site.email}
                </a>
              </li>
            )}
            {wa && (
              <li>
                <a href={wa} target="_blank" rel="noopener noreferrer" className="hover:text-gold-light">
                  WhatsApp
                </a>
              </li>
            )}
            {site.instagram && (
              <li>
                <a href={site.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-gold-light">
                  Instagram
                </a>
              </li>
            )}
            {site.facebook && (
              <li>
                <a href={site.facebook} target="_blank" rel="noopener noreferrer" className="hover:text-gold-light">
                  Facebook
                </a>
              </li>
            )}
            {!site.address && !site.email && !wa && (
              <li>
                <Link href="/contact" className="hover:text-gold-light">
                  Send us an enquiry
                </Link>
              </li>
            )}
          </ul>
        </div>
      </Container>
      <div className="border-t border-white/10 py-6 text-center text-xs text-white/50">
        © {new Date().getFullYear()} {site.name}. All rights reserved.
      </div>
    </footer>
  );
}
