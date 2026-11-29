# iQueen Lifestyle — AI-Powered International Fashion Catalogue & Wholesale Platform

> **"Fashion Beyond Borders."**  
> A high-grade B2B international fashion catalogue and wholesale enquiry platform for **iQueen Lifestyle**, a premier women's Western wear manufacturer, bulk supplier, and exporter headquartered in Surat, Gujarat, India.

---

## 1. System Overview

iQueen Lifestyle is not a conventional consumer e-commerce site. It is built as a quotation-based B2B international export engine with two core components:

1. **AI-Powered Admin Intelligence System**: An automated ingestion pipeline supporting PDF lookbooks, fashion photos (JPG, PNG, WebP), Excel line sheets (XLSX, CSV), and ZIP archives. Powered by multimodal vision and document analysis to extract garment attributes, confidence scores, and provenance (direct vs visually detected vs missing).
2. **Private International Wholesale Portal**: Approved wholesale buyers (boutique chains, department stores, and global fashion labels) explore complete garment specifications, graded size charts, and submit multi-style Requests for Quotation (RFQ) with FOB/CIF shipping requirements.

---

## 2. Technology Stack

- **Framework**: Next.js 14 with App Router, React 18, TypeScript
- **Styling & Design System**: Tailwind CSS (custom metallic gold accents `#C5A059`, dark charcoal typography `#111111`, and editorial serif typography)
- **Database & Authentication**: Supabase PostgreSQL with Row Level Security (RLS) policies
- **AI Engine**: Google Gemini Multimodal API with intelligent heuristic fallback for garment detection
- **PDF Generation**: `jspdf` & `jspdf-autotable` for vector lookbooks
- **Spreadsheets & ZIP**: `xlsx` and `jszip`
- **Deployment**: Vercel-ready

---

## 3. Brand Identity & Design Direction

- **Palette**:
  - Background: Clean White (`#FFFFFF`) & Warm Champagne (`#FAF7EE`)
  - Typography: Dark Charcoal (`#111111`, `#1A1A1A`)
  - Metallic Gold Accents: Signature `#C5A059` & `#D4AF37`
- **Typography**: Cormorant Garamond for editorial headings & Plus Jakarta Sans for technical data
- **Pricing Policy**: Strictly quotation-based. No public consumer retail prices are displayed.

---

## 4. Key Workflows & Features

### A. Multimodal AI Catalogue Upload & Review Engine
- Administrators upload bulk catalogues (PDF, Images, Excel, ZIP).
- The AI extraction engine parses each item, detecting:
  - Product Title & Suggested SKU
  - Category (Dresses, Co-ord Sets, Tops & Blouses, Jumpsuits, Outerwear)
  - Commercial Description & Fabric composition
  - Necklines, Sleeve types & lengths, Garment silhouettes
  - **Strict Accuracy Protocol**: Garment measurements (Bust, Waist, Hip) are never hallucinated. Missing values are left blank and flagged in amber for manual review.
  - **Duplicate Detection**: Flags potential duplicates against the existing catalogue.
  - Field-level provenance (`direct_extraction`, `vision_detected`, `ai_generated`, `missing`) with confidence percentages.
- **Editable AI Review Interface**: Split-screen editor allowing administrators to adjust images, add colors and sizes, correct fields, and either save as draft or approve & publish.

### B. Wholesale Buyer Gated Access & Registration
- Unauthenticated visitors can view brand credentials, manufacturing audits, and public teaser styles.
- Access to detailed tech-packs, measurement tables, and RFQ submission is restricted to **Approved Wholesale Buyers**.
- Buyer registration captures company name, contact person, country, business type, email, phone, website, and annual volume.
- New buyer accounts default to **Pending** status until approved by an administrator in the Buyer Management dashboard.

### C. Wholesale RFQ Cart & WhatsApp Integration
- Approved buyers can select color variants, graded sizes, and specify bulk quantities per style.
- One-click addition to the wholesale RFQ Cart.
- Submit multi-product RFQ with destination port (e.g. Felixstowe UK, Hamburg Germany, Dubai UAE) and custom branding notes.
- Generates pre-filled WhatsApp quotation inquiries with SKU, color, and quantity breakdowns.

### D. Branded PDF Catalogue Generator
- Administrators can select specific garments or seasonal collections to generate downloadable, print-ready PDF lookbooks.
- Includes iQueen Lifestyle gold border crest, company credentials, specifications tables, fabric GSM, and international export contact details.

---

## 5. Database Schema & Supabase Setup

The database contains 14 normalized tables:

1. `companies`: Wholesale buyer business profiles and KYC notes
2. `profiles`: User accounts linked with roles (`admin`, `buyer`, `staff`) and statuses (`pending`, `approved`, `rejected`, `suspended`)
3. `catalogue_uploads`: Upload logs for PDF, image, Excel, and ZIP batches
4. `processing_jobs`: Background processing progress and stage logs
5. `products`: Structured garment records with fabric, measurements, and AI metadata
6. `product_images`: Multiple photographs per garment with primary flags and order
7. `product_variants`: Color, size, SKU variant, and MOQ records
8. `collections`: Seasonal lookbooks (Summer, Winter, Resort, Evening)
9. `collection_products`: Join table associating garments with collections
10. `buyer_favorites`: Saved wholesale wishlists
11. `enquiries`: Official RFQ records with status transitions
12. `enquiry_items`: Line items with requested color, size, quantity, and target price
13. `admin_activity_logs`: Audit trail of all administrative actions
14. `site_settings`: Global export contact, address, MOQ, and supported currencies

### Applying Migrations to Supabase
1. Create a project at [supabase.com](https://supabase.com).
2. Open the SQL Editor in your Supabase dashboard.
3. Paste the contents of `supabase/migrations/20261116000000_init_iqueen.sql` and run it.
4. Copy your project URL and Anon Key into `.env.local`.

---

## 6. Instant Demo Persona Switcher

A built-in persona switcher is located at the top banner of the application, allowing immediate testing of all role-based permissions without needing email setup:

- **Administrator**: `admin@iqueenlifestyle.com` (Full access to AI Uploads, Product Review, Buyer Approvals, RFQ CRM & PDF Generator)
- **Approved Buyer**: `elena@nordicvogue.se` (Nordic Vogue, Sweden — Full catalogue access, measurements & RFQ submission)
- **Pending Buyer**: `sarah@velvethorizon.com` (Velvet Horizon, USA — Tests access gate and restricted catalogue view)
- **Public Visitor**: Tests public teasers and buyer registration workflow.

---

## 7. Local Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Visit `http://localhost:3000` in your browser.

---

## 8. Deployment to Vercel

```bash
# Build the production bundle
npm run build

# Deploy with Vercel CLI
vercel
```

Configure the environment variables in the Vercel dashboard:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `GEMINI_API_KEY`
- `NEXT_PUBLIC_WHATSAPP_NUMBER`

---

## 9. License & Commercial Rights

Copyright &copy; 2026 iQueen Lifestyle Private Limited. All international rights reserved.
