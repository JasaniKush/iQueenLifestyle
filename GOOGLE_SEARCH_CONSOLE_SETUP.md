# Google Search Console Setup Guide — iQueen Lifestyle

**Official Domain:** `https://iqueenlifestyle.com`  
**Google Search Console URL:** https://search.google.com/search-console  

> [!IMPORTANT]
> Domain verification and Search Console configuration require direct access to your Google account and DNS registrar. These steps cannot be automated from the codebase without your credentials.

---

## 1. Add and Verify Domain Property

1. Open [Google Search Console](https://search.google.com/search-console) and sign in with the Google account that owns iQueen Lifestyle's digital properties.
2. Click **Add property** and choose **Domain** (recommended over URL-prefix because it covers `https://`, `http://`, `www.`, and all subdomains).
3. Enter: `iqueenlifestyle.com`
4. Copy the **TXT verification record** provided by Google (e.g., `google-site-verification=...`).
5. Log in to your DNS provider (Cloudflare, GoDaddy, Namecheap, Route 53, etc.) and add a new **TXT** record on `@` (root domain) with that value.
6. Wait 5–30 minutes for DNS propagation and click **Verify** in Google Search Console.

### Optional URL-Prefix Verification (Code-Supported)
The codebase (`src/app/layout.tsx`) already supports HTML meta tag verification via environment variable:
- Set `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=<your-token>` in your production environment variables (Vercel / hosting dashboard) and redeploy if you also add a URL-prefix property for `https://iqueenlifestyle.com`.

---

## 2. Confirm Preferred Domain & HTTPS

- `next.config.mjs` already redirects `www.iqueenlifestyle.com` permanently (`308`) to `https://iqueenlifestyle.com`.
- All canonical tags in `src/lib/seo.ts` point to `https://iqueenlifestyle.com`.
- Verify in your hosting dashboard (e.g., Vercel Domains) that `iqueenlifestyle.com` is the primary domain and SSL/TLS is active.

---

## 3. Submit the XML Sitemap

1. In Google Search Console, select your `iqueenlifestyle.com` property.
2. Go to **Indexing → Sitemaps** in the left sidebar.
3. Under **Add a new sitemap**, enter: `sitemap.xml` (full URL: `https://iqueenlifestyle.com/sitemap.xml`).
4. Click **Submit**.
5. Confirm status shows **Success** and verify that discovered URLs include:
   - Homepage (`/`)
   - `/catalogue`, `/collections`, `/about`, `/manufacturing`, `/contact`, `/faq`, `/how-to-order`, `/wholesale-moq`
   - Wholesale landing pages (`/womens-western-wear-manufacturer-india`, `/womens-clothing-wholesale-supplier`, `/womens-apparel-exporter-india`, `/wholesale-clothing-for-boutiques`)
   - Dynamic category (`/catalogue/category/[slug]`), collection (`/collections/[slug]`), and published product (`/catalogue/[id]`) URLs.
6. Confirm private routes (`/admin/*`, `/buyer/*`, `/api/*`) do **not** appear in the sitemap.

---

## 4. URL Inspection & Indexing Requests

Use the **URL Inspection** bar at the top of Search Console to test and request indexing for priority Sitelink candidates:

1. `https://iqueenlifestyle.com/`
2. `https://iqueenlifestyle.com/catalogue`
3. `https://iqueenlifestyle.com/collections`
4. `https://iqueenlifestyle.com/manufacturing`
5. `https://iqueenlifestyle.com/about`
6. `https://iqueenlifestyle.com/contact`
7. `https://iqueenlifestyle.com/faq`
8. `https://iqueenlifestyle.com/womens-western-wear-manufacturer-india`

For each URL:
- Click **Test Live URL** to confirm HTTP `200`, Google-selected canonical matches user-declared canonical (`https://iqueenlifestyle.com/...`), and mobile usability passes.
- Click **Request Indexing** if the page is not yet indexed or was recently updated.

---

## 5. External Validation Tools

After deploying to production, validate live URLs with:
- **Rich Results Test:** https://search.google.com/test/rich-results (test `/`, `/catalogue/[id]`, `/collections/[slug]`, `/faq`)
- **Schema Markup Validator:** https://validator.schema.org/
- **PageSpeed Insights:** https://pagespeed.web.dev/ (test mobile & desktop Core Web Vitals on `/` and `/catalogue`)

---

## 6. Ongoing Monitoring Checklist

- **Indexing → Pages:** Monitor *Indexed* vs *Not indexed* counts; ensure `/admin`, `/buyer`, and `/login` stay excluded.
- **Enhancements / Shopping:** Monitor *Breadcrumbs*, *Merchant listings / Product snippets*, and *FAQ* reports for zero errors.
- **Experience → Core Web Vitals:** Track LCP, INP, and CLS on mobile and desktop.
- **Performance → Search results:** Track impressions, clicks, CTR, and average position for target queries:
  - `iQueen Lifestyle`
  - `Women's Western Wear Manufacturer in India`
  - `Wholesale Women's Western Wear`
  - `Women's Clothing Exporter from India`

---

## 7. Google Business Profile Eligibility Note

If iQueen Lifestyle operates a physical wholesale showroom/factory office in Surat (`U- 22-23, Upper Floor, Kuberji World, Surat - Kadodara Rd, Saroli, Surat, Gujarat 395010`) that receives B2B buyers during stated business hours, it may be eligible for a **Google Business Profile** (category: *Clothing Manufacturer* or *Clothing Wholesaler*). Verification typically requires video/postcard verification by the business owner at the Surat address.

