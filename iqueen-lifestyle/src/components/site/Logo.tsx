import Link from "next/link";

/**
 * Text wordmark used until the official logo file is added.
 * To switch to the real logo: put it at /public/logo.png and replace the body with
 * <Image src="/logo.png" alt="iQueen Lifestyle" width={160} height={48} priority />
 */
export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" aria-label="iQueen Lifestyle home" className="inline-flex flex-col leading-none">
      <span
        className={`font-display text-2xl font-semibold tracking-wide ${light ? "text-white" : "text-charcoal"}`}
      >
        i<span className="text-gold">Queen</span>
      </span>
      <span
        className={`mt-1 text-[0.6rem] uppercase tracking-[0.42em] ${light ? "text-white/70" : "text-stone"}`}
      >
        Lifestyle
      </span>
    </Link>
  );
}
