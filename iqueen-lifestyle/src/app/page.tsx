import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { Container, PhotoPlaceholder, SectionHeading } from "@/components/ui/Section";
import { site, whatsappLink } from "@/lib/site";

const categories = [
  { title: "Western Dresses", note: "Day-to-evening silhouettes" },
  { title: "Tops", note: "Everyday and occasion styles" },
  { title: "Co-ord Sets", note: "Matched sets for every season" },
  { title: "Party Wear", note: "Statement pieces for evenings out" },
  { title: "Casual Wear", note: "Easy, versatile essentials" },
  { title: "New Arrivals", note: "Latest additions to the range" },
];

const strengths = [
  {
    title: "Manufacturer direct",
    text: "We design and produce women's Western wear, so buyers work directly with the maker.",
  },
  {
    title: "Wholesale and bulk",
    text: "Our range is built for retailers, boutiques and distributors ordering in volume.",
  },
  {
    title: "International buyers",
    text: "Fashion Beyond Borders: we serve overseas buyers and handle export enquiries.",
  },
  {
    title: "Quotation based",
    text: "Tell us the styles, colours, sizes and quantities you need and we will respond with a tailored quotation.",
  },
];

export default function HomePage() {
  const wa = whatsappLink("Hello iQueen Lifestyle, I would like to enquire about wholesale.");
  return (
    <>
      {/* Hero */}
      <section className="bg-ivory">
        <Container className="grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-2">
          <div>
            <p className="fade-up mb-5 text-xs font-medium uppercase tracking-[0.3em] text-gold">
              Women&apos;s Western wear · Manufacturer &amp; exporter
            </p>
            <h1 className="fade-up text-6xl leading-[1.02] sm:text-7xl">
              {site.tagline.replace(".", "")}
              <span className="text-gold">.</span>
            </h1>
            <p className="fade-up mt-7 max-w-lg text-lg leading-relaxed text-stone">
              iQueen Lifestyle supplies women&apos;s Western wear in bulk to retailers, boutiques and wholesalers
              around the world.
            </p>
            <div className="fade-up mt-10 flex flex-wrap gap-4">
              <ButtonLink href="/register">Become a wholesale buyer</ButtonLink>
              <ButtonLink href="/collections" variant="outline">
                Explore collections
              </ButtonLink>
            </div>
          </div>
          {/* TODO: replace with a hero fashion photograph (e.g. <Image src="/images/hero.jpg" fill priority />) */}
          <PhotoPlaceholder label="Hero fashion photograph" className="aspect-[4/5] w-full" />
        </Container>
      </section>

      {/* Intro */}
      <section className="py-20 sm:py-28">
        <Container className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
          <SectionHeading eyebrow="Welcome" title="A fashion manufacturer for the global market" />
          <div className="space-y-5 leading-relaxed text-stone">
            <p>
              iQueen Lifestyle is a women&apos;s Western wear manufacturer, bulk supplier and international
              exporter. Our complete catalogue is shared privately with registered wholesale buyers.
            </p>
            <p>
              Register your business, and once your account is approved you can browse every style, view detailed
              specifications and send a single quotation request covering all the pieces you are interested in.
            </p>
            <Link href="/about" className="inline-block text-xs font-medium uppercase tracking-[0.18em] text-gold hover:text-gold-dark">
              Learn more about us →
            </Link>
          </div>
        </Container>
      </section>

      {/* Collections */}
      <section className="border-y border-line bg-ivory py-20 sm:py-28">
        <Container>
          <SectionHeading eyebrow="The range" title="Women's Western wear" align="center" />
          <div className="mt-14 grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((c) => (
              <Link
                key={c.title}
                href="/collections"
                className="group bg-white p-10 transition-colors hover:bg-ivory"
              >
                <h3 className="text-3xl transition-colors group-hover:text-gold">{c.title}</h3>
                <p className="mt-3 text-sm text-stone">{c.note}</p>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      {/* Strengths */}
      <section className="py-20 sm:py-28">
        <Container>
          <SectionHeading eyebrow="Why iQueen" title="Built for wholesale partnerships" />
          <div className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {strengths.map((s) => (
              <div key={s.title} className="border-t border-gold pt-6">
                <h3 className="text-2xl">{s.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-stone">{s.text}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* CTA */}
      <section className="bg-charcoal py-20 text-white sm:py-24">
        <Container className="text-center">
          <h2 className="mx-auto max-w-2xl text-4xl sm:text-5xl">Ready to see the full catalogue?</h2>
          <p className="mx-auto mt-5 max-w-xl text-white/70">
            Register as a wholesale buyer. After approval you will get access to every style, specification and the
            quotation request tools.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-4">
            <ButtonLink href="/register" variant="light">
              Register now
            </ButtonLink>
            {wa ? (
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center border border-white/60 px-7 py-3 text-xs font-medium uppercase tracking-[0.18em] transition-colors hover:border-gold hover:text-gold-light"
              >
                WhatsApp us
              </a>
            ) : (
              <ButtonLink href="/contact" variant="outline" className="border-white/60 text-white hover:bg-white hover:text-charcoal">
                Contact us
              </ButtonLink>
            )}
          </div>
        </Container>
      </section>
    </>
  );
}
