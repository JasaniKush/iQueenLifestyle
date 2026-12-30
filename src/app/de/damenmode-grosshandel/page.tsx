import React from 'react';
import { WholesaleLandingTemplate } from '@/components/seo/WholesaleLandingTemplate';
import { COUNTRY_HREFLANG_ALTERNATES, buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({
  title: 'Damenmode Großhandel aus Indien — Direkthersteller',
  description:
    'iQueen Lifestyle ist Ihr direkter Damenmode-Hersteller und Großhandels-Exporteur aus Surat, Indien. Kombinierbare 100-Stück-Mindestbestellmenge (MOQ) für deutsche Boutiquen und Händler.',
  path: '/de/damenmode-grosshandel',
  ogLocale: 'de_DE',
  languages: COUNTRY_HREFLANG_ALTERNATES,
  keywords: [
    'Damenmode Großhandel',
    'Damenbekleidung Großhandel Indien',
    'Bekleidungshersteller Indien',
    'Damenmode Hersteller',
    'Mode Großhandel für Boutiquen',
  ],
});

export default function GermanyWholesalePage() {
  return (
    <WholesaleLandingTemplate
      lang="de"
      eyebrow="Direktvertrieb & Export für Deutschland"
      title="Damenmode Großhandel & Bekleidungshersteller aus Indien"
      subtitle="Zeitgemäße Western-Damenmode direkt aus unserer Fertigung in Surat, Indien – für deutsche Boutiquen, Modehändler und E-Commerce-Marken mit flexibler 100-Stück-Gesamtbestellmenge."
      path="/de/damenmode-grosshandel"
      breadcrumbLabel="Damenmode Großhandel Deutschland"
      primaryCtaLabel="Großhandelskatalog ansehen"
      secondaryCtaLabel="Export-Team kontaktieren"
      faqHeading="Häufig gestellte Fragen (Deutschland B2B)"
      ctaEyebrow="Kombinierte Mindestbestellmenge: 100 Stück"
      ctaHeading="Starten Sie Ihre Großhandelsanfrage"
      ctaSubtext="Registrieren Sie sich als gewerblicher Einkäufer oder schreiben Sie unserem Export-Team direkt per WhatsApp unter +91 96011 93420."
      registerCtaLabel="Als Händler registrieren"
      whatsappCtaLabel="WhatsApp-Angebot anfordern"
      introHeading="Direkter Bezug vom Bekleidungshersteller ohne Zwischenhändler"
      introParagraphs={[
        'Deutsche Modeboutiquen und Einzelhändler suchen nach zuverlässigen Herstellern mit sauberer Verarbeitung, verlässlichen Passformen und kalkulierbaren Mindestabnahmen. iQueen Lifestyle produziert Damen-Westernmode direkt in Surat, Gujarat.',
        'Anders als klassische Großfabriken mit hohen Abnahmemengen pro Einzelmodell gilt unsere Mindestbestellmenge (MOQ) von 100 Stück für Ihren gesamten kombinierten Warenkorb. Sie können Kleider, Zweiteiler (Co-ord Sets), Blusen und Blazer frei kombinieren.',
      ]}
      highlights={[
        {
          title: '100 Stück kombinierter Warenkorb-MOQ',
          detail: 'Mischen Sie verschiedene Modelle, Farben und Größen innerhalb einer einzigen Bestellung statt 100 Stück pro Design abzunehmen.',
        },
        {
          title: 'EU-Passformen (EU 34–46)',
          detail: 'Schnittmuster und Größenskalierung abgestimmt auf europäische und deutsche Konfektionsstandards.',
        },
        {
          title: 'FOB / CIF / Luftfracht nach Deutschland',
          detail: 'Exportabwicklung nach Deutschland (z. B. Frankfurt, Hamburg, München) inklusive Handelsrechnung und Packliste.',
        },
      ]}
      sections={[
        {
          heading: 'EU-Textilkennzeichnung & GPSR-Anforderungen',
          body: [
            'Beim Import von Damenbekleidung nach Deutschland gelten die EU-Textilkennzeichnungsverordnung (EU) Nr. 1007/2011 sowie die Vorgaben der Produktsicherheitsverordnung (GPSR).',
          ],
          bullets: [
            'Materialzusammensetzung nach offiziellen EU-Faserbezeichnungen in deutscher Sprache für den deutschen Einzelhandel',
            'Pflegekennzeichnung (ISO 3758 / GINETEX-Standard) und individuelle Marken-Etiketten bei bestätigten Produktionsläufen',
            'Transparente Hersteller- und Importeurangaben auf Produkt- bzw. Verpackungsebene',
          ],
        },
        {
          heading: 'Sortiment für deutsche Boutiquen & Online-Shops',
          body: [
            'Unsere Kollektionen verbinden moderne Western-Silhouetten mit hochwertigen Stoffen wie Leinen-Mischgeweben, Viskose, Krepp und Satin.',
          ],
          bullets: [
            'Cocktail-, Midi- und Abendkleider sowie Resort-Kleider',
            'Abgestimmte Co-ord Sets und moderne Hosenanzüge',
            'Blusen, Oberteile, Hemden, Jumpsuits und strukturierte Blazer',
          ],
        },
      ]}
      faqs={[
        {
          q: 'Wie hoch ist die Mindestbestellmenge (MOQ) für Kunden aus Deutschland?',
          a: 'Unsere Mindestbestellmenge beträgt 100 Stück über Ihren gesamten kombinierten Warenkorb. Sie können verschiedene Artikel aus dem Katalog kombinieren.',
        },
        {
          q: 'Wie erfolgt der Versand von Indien nach Deutschland?',
          a: 'Wir liefern nach FOB-, CIF- oder EXW-Bedingungen per Luftfracht oder Seefracht inklusive der erforderlichen Exportdokumente für die deutsche Zollabfertigung.',
        },
        {
          q: 'Kann ich vor einer Großbestellung Muster oder ein individuelles Angebot anfordern?',
          a: 'Ja. Registrieren Sie sich für den B2B-Zugang oder kontaktieren Sie unser Export-Team direkt per WhatsApp (+91 96011 93420) bzw. E-Mail an export@iqueenlifestyle.com.',
        },
      ]}
      relatedLinks={[
        { label: 'Großhandelskatalog', href: '/catalogue' },
        { label: 'Kollektionen', href: '/collections' },
        { label: 'MOQ-Richtlinie', href: '/wholesale-moq' },
        { label: 'Bestellablauf', href: '/how-to-order' },
        { label: 'Kontakt & Export', href: '/contact' },
      ]}
    />
  );
}
