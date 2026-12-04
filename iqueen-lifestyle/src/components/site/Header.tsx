import Link from "next/link";
import { navLinks } from "@/lib/site";
import { getCurrentProfile } from "@/lib/auth";
import { signOut } from "@/app/actions/auth";
import { Logo } from "./Logo";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Section";

export async function Header() {
  const profile = await getCurrentProfile().catch(() => null);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
      <Container className="flex h-20 items-center justify-between gap-6">
        <Logo />

        <nav aria-label="Main" className="hidden items-center gap-9 md:flex">
          {navLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-xs font-medium uppercase tracking-[0.18em] text-charcoal transition-colors hover:text-gold"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          {profile ? (
            <>
              <ButtonLink
                href={profile.status === "approved" ? "/catalogue" : "/pending"}
                variant="outline"
                className="hidden px-5 py-2.5 sm:inline-flex"
              >
                {profile.status === "approved" ? "Catalogue" : "My account"}
              </ButtonLink>
              <form action={signOut}>
                <button className="text-xs uppercase tracking-[0.18em] text-stone hover:text-gold" type="submit">
                  Sign out
                </button>
              </form>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="hidden text-xs font-medium uppercase tracking-[0.18em] hover:text-gold sm:inline"
              >
                Buyer login
              </Link>
              <ButtonLink href="/register" className="px-5 py-2.5">
                Register
              </ButtonLink>
            </>
          )}
        </div>
      </Container>

      {/* Mobile navigation: simple, no JS required */}
      <nav aria-label="Mobile" className="flex justify-center gap-6 border-t border-line py-3 md:hidden">
        {navLinks.map((l) => (
          <Link key={l.href} href={l.href} className="text-[0.7rem] uppercase tracking-[0.16em] hover:text-gold">
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
