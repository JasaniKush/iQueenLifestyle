import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/Button";
import { Container, PageHero, PhotoPlaceholder } from "@/components/ui/Section";

export const metadata: Metadata = { title: "About us" };

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About us"
        title="Fashion Beyond Borders"
        intro="iQueen Lifestyle is a women's Western wear manufacturer, bulk supplier and international exporter."
      />
      <section className="py-20 sm:py-24">
        <Container className="grid items-center gap-14 lg:grid-cols-2">
          <div className="space-y-6 leading-relaxed text-stone">
            <p>
              We create women&apos;s Western wear for retailers, boutiques and wholesalers. As a manufacturer, we
              work directly with our buyers, from the first enquiry to the finished order.
            </p>
            <p>
              Our range is organised into collections so that buyers can quickly find the styles that suit their
              market. Every product has structured details: fabric, colours, sizes and garment measurements.
            </p>
            <p>
              We work on a quotation basis. Buyers choose the styles, colours, sizes and quantities they need, and our
              team prepares a quotation for the whole request.
            </p>
            <div className="pt-4">
              <ButtonLink href="/register">Register as a buyer</ButtonLink>
            </div>
          </div>
          {/* TODO: replace with a real photograph of the company / manufacturing */}
          <PhotoPlaceholder label="Company photograph" className="aspect-[4/3] w-full" />
        </Container>
      </section>
    </>
  );
}
