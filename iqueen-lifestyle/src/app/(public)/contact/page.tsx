import type { Metadata } from "next";
import { Container, PageHero } from "@/components/ui/Section";
import { ContactForm } from "@/components/site/AuthForms";
import { site, whatsappLink } from "@/lib/site";

export const metadata: Metadata = { title: "Contact us" };

export default function ContactPage() {
  const wa = whatsappLink("Hello iQueen Lifestyle, I would like to make an enquiry.");
  const details = [
    site.address && { label: "Address", value: site.address, href: "" },
    site.email && { label: "Email", value: site.email, href: `mailto:${site.email}` },
    wa && { label: "WhatsApp", value: "Chat with us", href: wa },
    site.instagram && { label: "Instagram", value: "Follow us", href: site.instagram },
    site.facebook && { label: "Facebook", value: "Follow us", href: site.facebook },
  ].filter(Boolean) as { label: string; value: string; href: string }[];

  return (
    <>
      <PageHero
        eyebrow="Contact us"
        title="Let's talk wholesale"
        intro="Send us an enquiry about our range, bulk orders or export requirements."
      />
      <section className="py-20 sm:py-24">
        <Container className="grid gap-16 lg:grid-cols-[1fr_1.5fr]">
          <div>
            <h2 className="text-3xl">Our details</h2>
            {details.length > 0 ? (
              <dl className="mt-8 space-y-6">
                {details.map((d) => (
                  <div key={d.label}>
                    <dt className="text-xs font-medium uppercase tracking-[0.2em] text-gold">{d.label}</dt>
                    <dd className="mt-1.5 whitespace-pre-line text-stone">
                      {d.href ? (
                        <a
                          href={d.href}
                          target={d.href.startsWith("http") ? "_blank" : undefined}
                          rel="noopener noreferrer"
                          className="hover:text-gold"
                        >
                          {d.value}
                        </a>
                      ) : (
                        d.value
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="mt-6 text-stone">Use the form and our team will reply to you directly.</p>
            )}
          </div>
          <div className="border border-line p-8 sm:p-10">
            <ContactForm />
          </div>
        </Container>
      </section>
    </>
  );
}
