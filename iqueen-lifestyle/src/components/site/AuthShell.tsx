import type { ReactNode } from "react";

export function AuthShell({
  title,
  intro,
  children,
  wide = false,
}: {
  title: string;
  intro?: string;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <section className="bg-ivory py-16 sm:py-24">
      <div className={`mx-auto px-5 ${wide ? "max-w-2xl" : "max-w-md"}`}>
        <div className="border border-line bg-white p-8 sm:p-10">
          <h1 className="text-4xl">{title}</h1>
          {intro && <p className="mt-3 text-sm leading-relaxed text-stone">{intro}</p>}
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </section>
  );
}
