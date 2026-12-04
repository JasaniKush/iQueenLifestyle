export const site = {
  name: "iQueen Lifestyle",
  tagline: "Fashion Beyond Borders.",
  description:
    "iQueen Lifestyle is a women's Western wear manufacturer, bulk supplier and international exporter.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  address: process.env.NEXT_PUBLIC_COMPANY_ADDRESS ?? "",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "",
  whatsapp: (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/[^\d]/g, ""),
  instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL ?? "",
  facebook: process.env.NEXT_PUBLIC_FACEBOOK_URL ?? "",
};

export const navLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/collections", label: "Collections" },
  { href: "/contact", label: "Contact" },
];

export const businessTypes = [
  "Retailer",
  "Boutique",
  "Wholesaler / Distributor",
  "Importer",
  "Online seller",
  "Brand / Label",
  "Other",
];

export function whatsappLink(text?: string) {
  if (!site.whatsapp) return "";
  const q = text ? `?text=${encodeURIComponent(text)}` : "";
  return `https://wa.me/${site.whatsapp}${q}`;
}
