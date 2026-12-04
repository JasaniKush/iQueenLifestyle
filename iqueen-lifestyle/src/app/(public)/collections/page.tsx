import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/Button";
import { Container, PageHero, PhotoPlaceholder } from "@/components/ui/Section";
import { getCurrentProfile } from "@/lib/auth";

export const metadata: Metadata = { title: "Collections" };

const themes = [
  { title: "Western Dresses", text: "Dresses for day, evening and everything in between." },
  { title: "Tops", text: "A wide range of women's tops in current styles." },
  { title: "Co-ord Sets", text: "Matching sets, ready to style as one." },
  { title: "Party Wear", text: "Occasion pieces with a polished finish." },
  { title: "Casual Wear", text: "Comfortable, easy-to-wear everyday fashion." },
  { title: "New Arrivals", text: "The latest styles added to our range." },
];

export default async function CollectionsPage() {
  const profile = await getCurrentProfile().catch(() => null);
  const approved = profile?.status === "approved";

  return (
    <>
      <PageHero
        eyebrow="Collections"
        title="Women's Western wear"
        intro="A look at the themes in our range. Individual styles, photographs and specifications are available to approved wholesale buyers."
      />
      <section className="py-20 sm:py-24">
        <Container>
          <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-3">
            {themes.map((t) => (
              <article key={t.title}>
                {/* TODO: replace with collection cover images managed from the admin dashboard */}
                <PhotoPlaceholder label={t.title} className="aspect-[3/4] w-full" />
                <h2 className="mt-6 text-3xl">{t.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-stone">{t.text}</p>
              </article>
            ))}
          </div>

          <div className="mt-20 border border-line bg-ivory p-10 text-center">
            <h2 className="text-3xl">{approved ? "Browse the full catalogue" : "See every style"}</h2>
            <p className="mx-auto mt-3 max-w-lg text-sm text-stone">
              {approved
                ? "Your account is approved. Open the catalogue to view all products."
                : "Register as a wholesale buyer to access the complete private catalogue after approval."}
            </p>
            <div className="mt-7">
              <ButtonLink href={approved ? "/catalogue" : "/register"}>
                {approved ? "Open catalogue" : "Register as a buyer"}
              </ButtonLink>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
