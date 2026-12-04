import Link from "next/link";
import type { ComponentProps } from "react";

type Variant = "primary" | "outline" | "ghost" | "light";

const styles: Record<Variant, string> = {
  primary: "bg-charcoal text-white hover:bg-gold border border-charcoal hover:border-gold",
  outline: "bg-transparent text-charcoal border border-charcoal hover:bg-charcoal hover:text-white",
  ghost: "bg-transparent text-charcoal border border-transparent hover:text-gold",
  light: "bg-white text-charcoal border border-white hover:bg-gold hover:border-gold hover:text-white",
};

const base =
  "inline-flex items-center justify-center gap-2 px-7 py-3 text-xs font-medium uppercase tracking-[0.18em] transition-colors disabled:opacity-50 disabled:pointer-events-none";

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ComponentProps<"button"> & { variant?: Variant }) {
  return <button className={`${base} ${styles[variant]} ${className}`} {...props} />;
}

export function ButtonLink({
  variant = "primary",
  className = "",
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant }) {
  return <Link className={`${base} ${styles[variant]} ${className}`} {...props} />;
}
