import type { ReactNode } from "react";

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-7xl px-5 sm:px-8 ${className}`}>{children}</div>;
}

export function SectionHeading({
  eyebrow,
  title,
  intro,
  align = "left",
}: {
  eyebrow?: string;
  title: string;
  intro?: string;
  align?: "left" | "center";
}) {
  return (
    <div className={`max-w-2xl ${align === "center" ? "mx-auto text-center" : ""}`}>
      {eyebrow && (
        <p className="mb-3 text-xs font-medium uppercase tracking-[0.28em] text-gold">{eyebrow}</p>
      )}
      <h2 className="text-4xl leading-tight sm:text-5xl">{title}</h2>
      {intro && <p className="mt-5 leading-relaxed text-stone">{intro}</p>}
    </div>
  );
}

export function PageHero({ eyebrow, title, intro }: { eyebrow: string; title: string; intro?: string }) {
  return (
    <section className="border-b border-line bg-ivory">
      <Container className="py-20 sm:py-28">
        <p className="fade-up mb-3 text-xs font-medium uppercase tracking-[0.28em] text-gold">{eyebrow}</p>
        <h1 className="fade-up max-w-3xl text-5xl leading-tight sm:text-6xl">{title}</h1>
        {intro && <p className="fade-up mt-6 max-w-2xl leading-relaxed text-stone">{intro}</p>}
      </Container>
    </section>
  );
}

/** Marks a spot where real photography will go. Replace with <Image> once photos are supplied. */
export function PhotoPlaceholder({ label, className = "" }: { label: string; className?: string }) {
  return (
    <div
      role="img"
      aria-label={label}
      className={`flex items-center justify-center border border-line bg-ivory text-center ${className}`}
    >
      <span className="px-6 text-xs uppercase tracking-[0.22em] text-stone/70">{label}</span>
    </div>
  );
}
