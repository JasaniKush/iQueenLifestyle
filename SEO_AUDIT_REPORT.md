# SEO Audit Report — iQueen Lifestyle

**Website:** https://iqueenlifestyle.com  
**Audit Date:** December 2026  
**Framework:** Next.js `14.2.20` (App Router), React `18.3.1`, TypeScript `5.7.2`, Tailwind CSS `3.4.16`  
**Backend / Auth:** Supabase (`@supabase/ssr`, `@supabase/supabase-js`) + Edge Middleware (`src/middleware.ts`)

---

## Executive Summary

The existing iQueen Lifestyle codebase already includes a solid baseline of Next.js App Router SEO primitives (`src/lib/seo.ts`, `src/app/robots.ts`, `src/app/sitemap.ts`, `JsonLd.tsx`, security headers, `www` → non-`www` 308 redirect, and `noIndex` on auth/admin/buyer routes).

However, the audit identified several **Critical**, **High**, and **Medium** issues that limit Google's entity understanding, risk structured-data policy violations, dilute homepage keyword/sitelinks signals, and introduce noisy crawl signals.

---

## 1. Existing Architecture Inventory

| Area | Current Implementation | Status |
| :--- | :--- | :--- |
| **Framework & Router** | Next.js `14.2.20` App Router (`src/app/`) | Verified |
| **Public Pages** | `/`, `/catalogue`, `/catalogue/[id]`, `/catalogue/category/[slug]`, `/collections`, `/collections/[slug]`, `/about`, `/manufacturing`, `/contact`, `/faq`, `/how-to-order`, `/wholesale-moq`, 4 B2B landing pages, 5 legal pages | Verified |
| **Private / Auth Routes** | `/admin/*` (protected by `src/middleware.ts` + `noIndex`), `/buyer/*` (`noIndex`), `/login`, `/register`, `/forgot-password`, `/reset-password` (`noIndex`) | Verified |
| **Metadata API** | `metadataBase` in `src/app/layout.tsx`, `buildMetadata()` in `src/lib/seo.ts` | Needs alignment |
| **Robots & Sitemap** | `src/app/robots.ts` and dynamic `src/app/sitemap.ts` | Needs refinement |
| **Structured Data** | `Organization`, `WebSite`, `BreadcrumbList`, `FAQPage`, `CollectionPage`, `Product` | Has policy & completeness issues |
| **Canonical & Redirects** | `www.iqueenlifestyle.com` → `https://iqueenlifestyle.com` permanent redirect in `next.config.mjs`; `alternates.canonical` via `buildMetadata()` | Verified |
| **Performance** | `next/font/google` (`Cormorant_Garamond`, `Plus_Jakarta_Sans`, `display: 'swap'`), `images: { unoptimized: true }` | Needs review |

---

## 2. Detailed Findings & Prioritized Recommendations

### Critical Priority

#### 1. Hidden `FAQPage` Structured Data on Homepage (Structured Data / Google Indexing)
- **Issue Identified:** `src/app/page.tsx` renders `<JsonLd data={buildFaqPageSchema(HOMEPAGE_FAQS)} />`, but `HOMEPAGE_FAQS` is never rendered visibly anywhere on the homepage.
- **Why It Matters:** Google's structured data guidelines strictly require JSON-LD markup to represent visible content on the page. Hidden `FAQPage` markup risks manual actions or structured data invalidation.
- **File Affected:** `src/app/page.tsx`
- **Recommended Correction:** Remove `buildFaqPageSchema(HOMEPAGE_FAQS)` from `src/app/page.tsx` (keep `FAQPage` schema only on `/faq` and landing pages where FAQs are visibly rendered).
- **Priority:** Critical

#### 2. Unstable & Non-Descriptive Homepage `<h1>` (On-Page SEO / Content Quality)
- **Issue Identified:** In `src/components/home/HeroSlider.tsx`, the `<h1>` is only rendered when `currentIndex === 0` (`const HeadingTag = index === 0 ? 'h1' : 'h2'`). When the slider auto-advances to slide 2 or 3, the `<h1>` is replaced by an `<h2>` in the DOM. Additionally, slide 0's heading (`"Tailored for the World. Fashion Beyond Borders."` in `src/lib/sample-data.ts`) lacks primary B2B manufacturing/export keywords.
- **Why It Matters:** The homepage `<h1>` is the strongest on-page heading signal for Google. A missing `<h1>` during client state transitions or a keyword-free poetic `<h1>` weakens relevance for *"Women's Western Wear Manufacturer & International Exporter"*.
- **Files Affected:** `src/components/home/HeroSlider.tsx`, `src/lib/sample-data.ts`, `src/app/page.tsx`
- **Recommended Correction:** Ensure the homepage has a single, persistent, semantically clear `<h1>` communicating iQueen Lifestyle's core positioning (*"Women's Western Wear Manufacturer & International Exporter"* or integrated into the hero above-the-fold without breaking the editorial design).
- **Priority:** Critical

---

### High Priority

#### 3. Homepage Title, Description & Open Graph Alignment (On-Page SEO)
- **Issue Identified:** `src/app/page.tsx` uses `"iQueen Lifestyle — International Fashion Catalogue & Wholesale Platform"` (71 chars), while `src/app/layout.tsx` `openGraph.title` uses `"iQueen Lifestyle — B2B Women Western Wear Manufacturer & Exporter"`.
- **Why It Matters:** The primary title tag exceeds ideal display length (~60 chars) and omits the core commercial keywords *"Women's Western Wear Manufacturer & Exporter"* in the `<title>` element.
- **Files Affected:** `src/app/page.tsx`, `src/app/layout.tsx`
- **Recommended Correction:** Align homepage `<title>` to `"iQueen Lifestyle | Women's Western Wear Manufacturer & Exporter"` and meta description to `"iQueen Lifestyle is a women's Western Wear manufacturer and international wholesale exporter from India. Discover premium collections, bulk ordering and export solutions."`
- **Priority:** High

#### 4. Dynamic `new Date()` `lastModified` on Static Sitemap Routes (Technical SEO / Google Indexing)
- **Issue Identified:** `src/app/sitemap.ts` assigns `const now = new Date()` as `lastModified` to all 18 static routes on every dynamic request.
- **Why It Matters:** Reporting a constantly changing `lastmod` timestamp on unchanged static pages reduces Googlebot trust in `lastmod` signals and wastes crawl budget.
- **File Affected:** `src/app/sitemap.ts`
- **Recommended Correction:** Use a fixed build/content revision date for static routes while retaining real `updated_at` / `created_at` timestamps from Supabase for dynamic categories, collections, and products.
- **Priority:** High

#### 5. Incomplete `Organization` & Missing Catalogue `CollectionPage` Schema (Structured Data)
- **Issue Identified:**
  - `buildOrganizationSchema()` in `src/lib/seo.ts` omits `description`, `legalName`, `foundingLocation`, and `knowsAbout`.
  - `/catalogue` (`src/app/catalogue/page.tsx`) and `/collections` (`src/app/collections/page.tsx`) only emit `BreadcrumbList` and lack `CollectionPage` / `ItemList` structured data.
- **Why It Matters:** Richer `Organization` and `CollectionPage` schemas help Google's Knowledge Graph connect iQueen Lifestyle to women's Western wear manufacturing, wholesale supply, and international export.
- **Files Affected:** `src/lib/seo.ts`, `src/app/catalogue/page.tsx`, `src/app/collections/page.tsx`
- **Recommended Correction:** Enhance `buildOrganizationSchema()` with verified company description and `knowsAbout` topics; add `CollectionPage` + `ItemList` JSON-LD to `/catalogue` and `/collections`.
- **Priority:** High

---

### Medium Priority

#### 6. Generic Anchor Text & Footer Sitelink Grouping (Internal Linking)
- **Issue Identified:**
  - On `src/app/page.tsx`, CTAs use generic text such as `"Learn More"` (About section) and `"Contact Us"` (bottom CTA).
  - In `src/components/layout/Footer.tsx`, `Customer Information` mixes buyer guides (`How to Order`, `Wholesale MOQ`, `FAQ`) with 4 SEO landing pages in a single 8-link list, and has no dedicated `Wholesale & Export` vs `Collections` separation.
  - Several pages emit `BreadcrumbList` JSON-LD without visible HTML breadcrumb trails matching the schema.
- **Why It Matters:** Descriptive anchor text and a clean, logical footer hierarchy reinforce topical relevance and help Google identify primary Sitelinks candidates.
- **Files Affected:** `src/app/page.tsx`, `src/components/layout/Footer.tsx`, `src/components/seo/WholesaleLandingTemplate.tsx`, public subpages
- **Recommended Correction:** Replace generic `"Learn More"` with `"About iQueen Lifestyle"` / `"Explore Our Manufacturing Story"`, reorganize footer columns cleanly (`Company`, `Collections & Catalogue`, `Wholesale & Export`, `Legal`), and add visible breadcrumbs where `BreadcrumbList` schema is present.
- **Priority:** Medium

#### 7. International Target Market Coverage on Key Pages (International SEO)
- **Issue Identified:** While `UK`, `USA`, `UAE`, `Germany`, `Australia`, and `Canada` are key target markets (with ~5–7 day sample turnaround and 100-piece MOQ), Germany and specific export conditions are underrepresented on the homepage and `/contact`.
- **Why It Matters:** Explicit, natural coverage of target export destinations and sample timelines improves international B2B relevance without creating thin doorway pages.
- **Files Affected:** `src/app/page.tsx`, `src/app/about/page.tsx`, `src/components/contact/ContactClient.tsx`
- **Recommended Correction:** Naturally integrate verified export markets (UK, USA, UAE, Germany, Australia, Canada) and 5–7 day sample availability into existing B2B copy.
- **Priority:** Medium

#### 8. Hero Image Asset Weight & Unoptimized Images Config (Performance / Mobile SEO)
- **Issue Identified:** `public/hero-campaign.webp` is `1,081,755` bytes (~1.08 MB), and `next.config.mjs` sets `images: { unoptimized: true }`.
- **Why It Matters:** Large desktop hero payloads can increase Largest Contentful Paint (LCP) on slower connections, though `hero-campaign-tablet.webp` (162 KB) and `hero-campaign-mobile.webp` (122 KB) already mitigate mobile/tablet LCP.
- **Files Affected:** `next.config.mjs`, `public/hero-campaign.webp`
- **Recommended Correction:** Retain `images: { unoptimized: true }` if required for local `/public/uploads/` compatibility, and note `hero-campaign.webp` compression as a recommended asset optimization.
- **Priority:** Medium

---

### Low Priority

#### 9. `robots.txt` Cleanliness & Query Parameter Handling (Technical SEO)
- **Issue Identified:** `src/app/robots.ts` includes `host: 'https://iqueenlifestyle.com'` (Yandex-specific directive ignored by Google) and allows crawling of `/catalogue?search=...` query URLs.
- **Why It Matters:** Minor crawl efficiency improvement; canonical tags on `/catalogue` already consolidate `?search=` back to `https://iqueenlifestyle.com/catalogue`.
- **File Affected:** `src/app/robots.ts`
- **Recommended Correction:** Keep `/catalogue` canonicalized to `https://iqueenlifestyle.com/catalogue` and optionally disallow `/catalogue?*search=` or rely on canonical consolidation (already working).
- **Priority:** Low

---

## 3. Security & Functional Integrity Check

- `src/middleware.ts` enforces cookie-based edge protection on `/admin/:path*` (excluding `/admin/login`).
- `src/app/admin/layout.tsx` and `src/app/buyer/layout.tsx` both enforce `robots: { index: false, follow: false }`.
- Auth routes (`/login`, `/register`, `/forgot-password`, `/reset-password`) all enforce `noIndex: true`.
- Public product SSR routes (`/`, `/catalogue`, `/catalogue/[id]`, `/catalogue/category/[slug]`) explicitly strip `bust_measurements`, `waist_measurements`, `hip_measurements`, and disabled `wholesale_price` fields before rendering.
- **No security or business-logic regressions will be introduced.**

