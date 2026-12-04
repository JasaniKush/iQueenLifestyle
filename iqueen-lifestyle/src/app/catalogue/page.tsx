import type { Metadata } from "next";
import { Container, PageHero } from "@/components/ui/Section";
import { requireApprovedBuyer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Catalogue" };

export default async function CataloguePage() {
  const profile = await requireApprovedBuyer();
  const supabase = await createClient();

  // Row Level Security guarantees only published products are returned, and only to approved buyers.
  const { count } = await supabase.from("products").select("id", { count: "exact", head: true });

  return (
    <>
      <PageHero
        eyebrow="Private catalogue"
        title={`Welcome, ${profile.contact_person}`}
        intro="Your account is approved. The searchable product catalogue, wishlist and quotation requests arrive in the next build phases."
      />
      <section className="py-20">
        <Container>
          <div className="border border-line bg-ivory p-12 text-center">
            <p className="text-sm text-stone">
              {count ? `${count} published products available.` : "No products have been published yet."}
            </p>
          </div>
        </Container>
      </section>
    </>
  );
}
