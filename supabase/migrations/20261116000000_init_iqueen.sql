-- ====================================================================
-- iQueen Lifestyle: AI-Powered International Fashion Catalogue & Wholesale Platform
-- Complete PostgreSQL Database Schema & Row-Level-Security (RLS) Policies
-- ====================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. COMPANIES TABLE
CREATE TABLE IF NOT EXISTS public.companies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_name TEXT NOT NULL,
    business_type TEXT NOT NULL CHECK (business_type IN ('Wholesaler', 'Boutique Chain', 'Department Store', 'E-commerce Brand', 'Distributor', 'Other')),
    country TEXT NOT NULL,
    business_email TEXT NOT NULL,
    phone TEXT NOT NULL,
    website TEXT,
    tax_id TEXT,
    years_in_business INTEGER DEFAULT 1,
    expected_order_volume TEXT,
    verification_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. USER PROFILES TABLE (Linked with Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'buyer' CHECK (role IN ('admin', 'buyer', 'staff')),
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'suspended')),
    company_id UUID REFERENCES public.companies(id) ON DELETE SET NULL,
    phone TEXT,
    avatar_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. CATALOGUE UPLOADS TABLE
CREATE TABLE IF NOT EXISTS public.catalogue_uploads (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    admin_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    original_filename TEXT NOT NULL,
    file_type TEXT NOT NULL,
    file_size BIGINT NOT NULL,
    storage_path TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
    total_items_detected INTEGER DEFAULT 0,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. PROCESSING JOBS TABLE
CREATE TABLE IF NOT EXISTS public.processing_jobs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    upload_id UUID NOT NULL REFERENCES public.catalogue_uploads(id) ON DELETE CASCADE,
    job_type TEXT NOT NULL CHECK (job_type IN ('pdf_parse', 'vision_extract', 'excel_import', 'zip_extract')),
    progress_percentage INTEGER DEFAULT 0 CHECK (progress_percentage BETWEEN 0 AND 100),
    current_stage TEXT NOT NULL,
    error_message TEXT,
    started_at TIMESTAMPTZ DEFAULT NOW(),
    completed_at TIMESTAMPTZ
);

-- 5. PRODUCTS TABLE
CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sku TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    subcategory TEXT,
    description TEXT NOT NULL,
    fabric TEXT NOT NULL,
    pattern TEXT,
    neckline TEXT,
    sleeve_type TEXT,
    sleeve_length TEXT,
    garment_length TEXT,
    garment_height TEXT,
    fit_type TEXT,
    bust_measurements TEXT,
    waist_measurements TEXT,
    hip_measurements TEXT,
    other_measurements TEXT,
    measurement_unit TEXT DEFAULT 'cm' CHECK (measurement_unit IN ('cm', 'inch')),
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('processing', 'pending_review', 'draft', 'published', 'archived')),
    is_featured BOOLEAN DEFAULT FALSE,
    ai_metadata JSONB DEFAULT '{}'::jsonb,
    admin_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. PRODUCT IMAGES TABLE
CREATE TABLE IF NOT EXISTS public.product_images (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    storage_path TEXT,
    is_primary BOOLEAN DEFAULT FALSE,
    display_order INTEGER DEFAULT 0,
    alt_text TEXT,
    source_upload_id UUID REFERENCES public.catalogue_uploads(id) ON DELETE SET NULL,
    page_number INTEGER,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. PRODUCT VARIANTS TABLE
CREATE TABLE IF NOT EXISTS public.product_variants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    color_name TEXT NOT NULL,
    color_hex TEXT,
    size TEXT NOT NULL,
    sku_variant TEXT,
    moq INTEGER DEFAULT 50,
    in_stock BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. COLLECTIONS TABLE
CREATE TABLE IF NOT EXISTS public.collections (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description TEXT NOT NULL,
    cover_image_url TEXT NOT NULL,
    display_order INTEGER DEFAULT 0,
    is_published BOOLEAN DEFAULT TRUE,
    season_year TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. COLLECTION PRODUCTS JOIN TABLE
CREATE TABLE IF NOT EXISTS public.collection_products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    collection_id UUID NOT NULL REFERENCES public.collections(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    display_order INTEGER DEFAULT 0,
    UNIQUE(collection_id, product_id)
);

-- 10. BUYER FAVORITES TABLE
CREATE TABLE IF NOT EXISTS public.buyer_favorites (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    buyer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(buyer_id, product_id)
);

-- 11. ENQUIRIES TABLE
CREATE TABLE IF NOT EXISTS public.enquiries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    reference_number TEXT NOT NULL UNIQUE,
    buyer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    company_id UUID REFERENCES public.companies(id) ON DELETE SET NULL,
    destination_country TEXT NOT NULL,
    message TEXT,
    preferred_shipping_method TEXT,
    status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'under_review', 'contacted', 'quotation_sent', 'negotiation', 'converted', 'closed')),
    internal_notes TEXT,
    quotation_file_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. ENQUIRY ITEMS TABLE
CREATE TABLE IF NOT EXISTS public.enquiry_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    enquiry_id UUID NOT NULL REFERENCES public.enquiries(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    variant_id UUID REFERENCES public.product_variants(id) ON DELETE SET NULL,
    requested_color TEXT NOT NULL,
    requested_size TEXT NOT NULL,
    requested_quantity INTEGER NOT NULL CHECK (requested_quantity > 0),
    target_price_note TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 13. ADMIN ACTIVITY LOGS TABLE
CREATE TABLE IF NOT EXISTS public.admin_activity_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    admin_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    action_type TEXT NOT NULL,
    target_resource TEXT NOT NULL,
    details JSONB DEFAULT '{}'::jsonb,
    ip_address TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 14. SITE SETTINGS TABLE
CREATE TABLE IF NOT EXISTS public.site_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_name TEXT NOT NULL DEFAULT 'iQueen Lifestyle',
    brand_tagline TEXT NOT NULL DEFAULT 'Fashion Beyond Borders.',
    contact_email TEXT NOT NULL DEFAULT 'export@iqueenlifestyle.com',
    contact_phone TEXT NOT NULL DEFAULT '+91 96011 93420',
    whatsapp_number TEXT NOT NULL DEFAULT '+91 96011 93420',
    export_address TEXT NOT NULL DEFAULT 'U- 22-23, Upper Floor, Kuberji World, Surat - Kadodara Rd, Saroli, Surat, Gujarat 395010',
    min_order_quantity_default INTEGER DEFAULT 100,
    supported_currencies TEXT[] DEFAULT ARRAY['USD', 'EUR', 'GBP', 'INR'],
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ====================================================================
-- INDEXES FOR HIGH-PERFORMANCE QUERIES
-- ====================================================================
CREATE INDEX IF NOT EXISTS idx_products_sku ON public.products(sku);
CREATE INDEX IF NOT EXISTS idx_products_status ON public.products(status);
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category);
CREATE INDEX IF NOT EXISTS idx_product_images_product_id ON public.product_images(product_id);
CREATE INDEX IF NOT EXISTS idx_product_variants_product_id ON public.product_variants(product_id);
CREATE INDEX IF NOT EXISTS idx_enquiries_buyer_id ON public.enquiries(buyer_id);
CREATE INDEX IF NOT EXISTS idx_enquiries_status ON public.enquiries(status);
CREATE INDEX IF NOT EXISTS idx_enquiry_items_enquiry_id ON public.enquiry_items(enquiry_id);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_status ON public.profiles(status);

-- ====================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ====================================================================

ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.catalogue_uploads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.processing_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collection_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.buyer_favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiry_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- Helper function to check if current user is an Admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Helper function to check if current user is an Approved Buyer
CREATE OR REPLACE FUNCTION public.is_approved_buyer()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'buyer' AND status = 'approved'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- PRODUCTS:
-- Admins can view/edit all products
CREATE POLICY "Admins full access on products" ON public.products
FOR ALL TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- Approved Buyers can only SELECT published products
CREATE POLICY "Approved buyers view published products" ON public.products
FOR SELECT TO authenticated
USING (public.is_approved_buyer() AND status = 'published');

-- Public users cannot view unapproved products directly (Only featured teasers via explicit public view or gate)

-- PRODUCT IMAGES:
CREATE POLICY "Admins full access on images" ON public.product_images
FOR ALL TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

CREATE POLICY "Approved buyers view published product images" ON public.product_images
FOR SELECT TO authenticated
USING (
  public.is_approved_buyer() AND
  EXISTS (SELECT 1 FROM public.products p WHERE p.id = product_id AND p.status = 'published')
);

-- COLLECTIONS:
CREATE POLICY "Admins full access on collections" ON public.collections
FOR ALL TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

CREATE POLICY "Anyone can view published collections" ON public.collections
FOR SELECT TO public
USING (is_published = true);

-- ENQUIRIES:
CREATE POLICY "Admins full access on enquiries" ON public.enquiries
FOR ALL TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

CREATE POLICY "Buyers access own enquiries" ON public.enquiries
FOR ALL TO authenticated
USING (buyer_id = auth.uid())
WITH CHECK (buyer_id = auth.uid());

CREATE POLICY "Buyers access own enquiry items" ON public.enquiry_items
FOR ALL TO authenticated
USING (
  EXISTS (SELECT 1 FROM public.enquiries e WHERE e.id = enquiry_id AND e.buyer_id = auth.uid())
)
WITH CHECK (
  EXISTS (SELECT 1 FROM public.enquiries e WHERE e.id = enquiry_id AND e.buyer_id = auth.uid())
);

-- PROFILES:
CREATE POLICY "Users read their own profile" ON public.profiles
FOR SELECT TO authenticated
USING (id = auth.uid() OR public.is_admin());

CREATE POLICY "Users update their own profile" ON public.profiles
FOR UPDATE TO authenticated
USING (id = auth.uid())
WITH CHECK (id = auth.uid());

CREATE POLICY "Admins update all profiles" ON public.profiles
FOR ALL TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- SITE SETTINGS:
CREATE POLICY "Anyone can read site settings" ON public.site_settings
FOR SELECT TO public
USING (true);

CREATE POLICY "Only admins can modify site settings" ON public.site_settings
FOR ALL TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());
