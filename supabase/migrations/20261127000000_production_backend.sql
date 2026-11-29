-- ====================================================================
-- iQueen Lifestyle: Production Supabase PostgreSQL Relational Schema
-- Version: 20261127000000_production_backend.sql
-- ====================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ────────────────────────────────────────────────────────────────────
-- 1. PROFILES TABLE (Linked with auth.users or direct platform profiles)
-- ────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    company_name TEXT,
    country TEXT,
    phone TEXT,
    business_type TEXT CHECK (business_type IN ('Wholesaler', 'Boutique Chain', 'Department Store', 'E-commerce Brand', 'Distributor', 'Other')),
    role TEXT NOT NULL DEFAULT 'buyer' CHECK (role IN ('admin', 'buyer', 'staff')),
    buyer_status TEXT NOT NULL DEFAULT 'pending' CHECK (buyer_status IN ('pending', 'approved', 'rejected', 'suspended')),
    status TEXT NOT NULL DEFAULT 'pending',
    avatar_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Backward compatibility columns if needed
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'profiles' AND column_name = 'status'
    ) THEN
        ALTER TABLE public.profiles ADD COLUMN status TEXT DEFAULT 'pending';
    END IF;
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'profiles' AND column_name = 'user_id'
    ) THEN
        ALTER TABLE public.profiles ADD COLUMN user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;
    END IF;
END $$;

-- Auto-sync trigger for new Supabase Auth users
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, user_id, email, full_name, role, buyer_status, status)
  VALUES (
    new.id,
    new.id,
    new.email,
    COALESCE(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', new.email),
    COALESCE(new.raw_user_meta_data->>'role', 'buyer'),
    COALESCE(new.raw_user_meta_data->>'buyer_status', 'pending'),
    COALESCE(new.raw_user_meta_data->>'buyer_status', 'pending')
  )
  ON CONFLICT (email) DO UPDATE SET
    user_id = EXCLUDED.user_id,
    updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- ────────────────────────────────────────────────────────────────────
-- 2. CATALOGUES TABLE
-- ────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.catalogues (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    original_file_path TEXT NOT NULL,
    file_hash TEXT,
    file_size BIGINT NOT NULL DEFAULT 0,
    total_pages INTEGER DEFAULT 0,
    uploaded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    processing_status TEXT NOT NULL DEFAULT 'pending' CHECK (processing_status IN ('pending', 'processing', 'completed', 'failed')),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ────────────────────────────────────────────────────────────────────
-- 3. PRODUCTS TABLE
-- ────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    catalogue_id UUID REFERENCES public.catalogues(id) ON DELETE SET NULL,
    product_code TEXT NOT NULL UNIQUE,
    product_name TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    category TEXT NOT NULL,
    subcategory TEXT,
    fabric TEXT NOT NULL DEFAULT '',
    colour TEXT,
    pattern TEXT,
    neckline TEXT,
    sleeve_type TEXT,
    sleeve_length TEXT,
    garment_length TEXT,
    fit_type TEXT,
    available_sizes TEXT[] DEFAULT ARRAY[]::TEXT[],
    measurements JSONB DEFAULT '{}'::jsonb,
    bust_measurements TEXT,
    waist_measurements TEXT,
    hip_measurements TEXT,
    measurement_unit TEXT DEFAULT 'cm' CHECK (measurement_unit IN ('cm', 'inch')),
    review_status TEXT NOT NULL DEFAULT 'pending_review' CHECK (review_status IN ('pending_review', 'reviewed', 'rejected')),
    publishing_status TEXT NOT NULL DEFAULT 'draft' CHECK (publishing_status IN ('draft', 'published', 'archived')),
    is_featured BOOLEAN DEFAULT FALSE,
    ai_metadata JSONB DEFAULT '{}'::jsonb,
    admin_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Backward-compatible columns for existing SKU & title queries
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'products' AND column_name = 'sku'
    ) THEN
        ALTER TABLE public.products ADD COLUMN sku TEXT;
    END IF;
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'products' AND column_name = 'title'
    ) THEN
        ALTER TABLE public.products ADD COLUMN title TEXT;
    END IF;
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'products' AND column_name = 'status'
    ) THEN
        ALTER TABLE public.products ADD COLUMN status TEXT DEFAULT 'pending_review';
    END IF;
END $$;

-- ────────────────────────────────────────────────────────────────────
-- 4. PRODUCT IMAGES TABLE
-- ────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.product_images (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    storage_path TEXT NOT NULL,
    image_url TEXT,
    original_catalogue_id UUID REFERENCES public.catalogues(id) ON DELETE SET NULL,
    source_page_number INTEGER,
    extraction_method TEXT DEFAULT 'pypdf_stream',
    image_width INTEGER,
    image_height INTEGER,
    is_primary BOOLEAN DEFAULT FALSE,
    display_order INTEGER DEFAULT 1,
    alt_text TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ────────────────────────────────────────────────────────────────────
-- 5. CATALOGUE JOBS TABLE
-- ────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.catalogue_jobs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    catalogue_id UUID NOT NULL REFERENCES public.catalogues(id) ON DELETE CASCADE,
    job_status TEXT NOT NULL DEFAULT 'pending' CHECK (job_status IN ('pending', 'running', 'completed', 'failed')),
    progress INTEGER DEFAULT 0 CHECK (progress BETWEEN 0 AND 100),
    error_message TEXT,
    started_at TIMESTAMPTZ DEFAULT NOW(),
    completed_at TIMESTAMPTZ
);

-- ────────────────────────────────────────────────────────────────────
-- 6. BUYER APPLICATIONS TABLE
-- ────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.buyer_applications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    company_name TEXT NOT NULL,
    country TEXT NOT NULL,
    business_email TEXT NOT NULL,
    phone TEXT NOT NULL,
    business_type TEXT NOT NULL,
    website TEXT,
    years_in_business INTEGER DEFAULT 1,
    expected_order_volume TEXT,
    application_status TEXT NOT NULL DEFAULT 'pending' CHECK (application_status IN ('pending', 'approved', 'rejected')),
    reviewed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    reviewed_at TIMESTAMPTZ,
    admin_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ────────────────────────────────────────────────────────────────────
-- 7. ENQUIRIES TABLE
-- ────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.enquiries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    reference_number TEXT NOT NULL UNIQUE,
    buyer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    enquiry_status TEXT NOT NULL DEFAULT 'new' CHECK (enquiry_status IN ('new', 'under_review', 'contacted', 'quotation_sent', 'negotiation', 'converted', 'closed')),
    destination_country TEXT NOT NULL,
    message TEXT,
    preferred_shipping_method TEXT,
    internal_notes TEXT,
    quotation_file_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ────────────────────────────────────────────────────────────────────
-- 8. ENQUIRY ITEMS TABLE
-- ────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.enquiry_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    enquiry_id UUID NOT NULL REFERENCES public.enquiries(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    requested_color TEXT,
    requested_size TEXT,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    target_price_note TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ────────────────────────────────────────────────────────────────────
-- 9. RFQS (REQUEST FOR QUOTATION) TABLE
-- ────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.rfqs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    buyer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    enquiry_id UUID NOT NULL REFERENCES public.enquiries(id) ON DELETE CASCADE,
    rfq_number TEXT NOT NULL UNIQUE,
    request_status TEXT NOT NULL DEFAULT 'submitted' CHECK (request_status IN ('submitted', 'priced', 'accepted', 'declined')),
    fob_target_currency TEXT DEFAULT 'USD',
    admin_response TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ────────────────────────────────────────────────────────────────────
-- 10. ADMIN ACTIVITY LOGS TABLE
-- ────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.admin_activity_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    admin_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id TEXT NOT NULL,
    details JSONB DEFAULT '{}'::jsonb,
    ip_address TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ────────────────────────────────────────────────────────────────────
-- INDEXES
-- ────────────────────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_products_product_code ON public.products(product_code);
CREATE INDEX IF NOT EXISTS idx_products_publishing_status ON public.products(publishing_status);
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category);
CREATE INDEX IF NOT EXISTS idx_product_images_product_id ON public.product_images(product_id);
CREATE INDEX IF NOT EXISTS idx_enquiries_buyer_id ON public.enquiries(buyer_id);
CREATE INDEX IF NOT EXISTS idx_enquiry_items_enquiry_id ON public.enquiry_items(enquiry_id);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_buyer_status ON public.profiles(buyer_status);
CREATE INDEX IF NOT EXISTS idx_catalogues_status ON public.catalogues(processing_status);

-- ────────────────────────────────────────────────────────────────────
-- ROW LEVEL SECURITY (RLS)
-- ────────────────────────────────────────────────────────────────────
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.catalogues ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.catalogue_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.buyer_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiry_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rfqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_activity_logs ENABLE ROW LEVEL SECURITY;

-- Helper function: Is current session an Admin?
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE (id = auth.uid() OR user_id = auth.uid()) AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Helper function: Is current session an Approved Buyer?
CREATE OR REPLACE FUNCTION public.is_approved_buyer()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE (id = auth.uid() OR user_id = auth.uid()) AND role = 'buyer' AND (buyer_status = 'approved' OR status = 'approved')
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ────────────────────────────────────────────────────────────────────
-- RLS POLICIES
-- ────────────────────────────────────────────────────────────────────

-- PROFILES
CREATE POLICY "Users read own profile" ON public.profiles
FOR SELECT USING (id = auth.uid() OR user_id = auth.uid() OR public.is_admin());

CREATE POLICY "Users update own profile" ON public.profiles
FOR UPDATE USING (id = auth.uid() OR user_id = auth.uid()) WITH CHECK (id = auth.uid() OR user_id = auth.uid());

CREATE POLICY "Admins full access on profiles" ON public.profiles
FOR ALL USING (public.is_admin());

-- PRODUCTS
-- 1. Public / Guests can view approved, published products
CREATE POLICY "Public can view published products" ON public.products
FOR SELECT USING (publishing_status = 'published' OR status = 'published');

-- 2. Admins can view/edit/delete all products
CREATE POLICY "Admins manage all products" ON public.products
FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- PRODUCT IMAGES
CREATE POLICY "Public can view images of published products" ON public.product_images
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.products p
    WHERE p.id = product_id AND (p.publishing_status = 'published' OR p.status = 'published')
  )
);

CREATE POLICY "Admins manage all product images" ON public.product_images
FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- CATALOGUES & JOBS (Private Admin Only)
CREATE POLICY "Admins full access on catalogues" ON public.catalogues
FOR ALL USING (public.is_admin());

CREATE POLICY "Admins full access on catalogue jobs" ON public.catalogue_jobs
FOR ALL USING (public.is_admin());

-- BUYER APPLICATIONS
CREATE POLICY "Buyers view own applications" ON public.buyer_applications
FOR SELECT USING (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "Buyers submit own applications" ON public.buyer_applications
FOR INSERT WITH CHECK (user_id = auth.uid() OR auth.uid() IS NULL);

CREATE POLICY "Admins review applications" ON public.buyer_applications
FOR ALL USING (public.is_admin());

-- ENQUIRIES & ITEMS
CREATE POLICY "Buyers manage own enquiries" ON public.enquiries
FOR ALL USING (buyer_id = auth.uid() OR public.is_admin())
WITH CHECK (buyer_id = auth.uid() OR public.is_admin());

CREATE POLICY "Buyers manage own enquiry items" ON public.enquiry_items
FOR ALL USING (
  EXISTS (SELECT 1 FROM public.enquiries e WHERE e.id = enquiry_id AND (e.buyer_id = auth.uid() OR public.is_admin()))
)
WITH CHECK (
  EXISTS (SELECT 1 FROM public.enquiries e WHERE e.id = enquiry_id AND (e.buyer_id = auth.uid() OR public.is_admin()))
);

-- RFQS (Approved Buyers only)
CREATE POLICY "Approved buyers manage own rfqs" ON public.rfqs
FOR ALL USING (buyer_id = auth.uid() OR public.is_admin())
WITH CHECK ((buyer_id = auth.uid() AND public.is_approved_buyer()) OR public.is_admin());

-- ADMIN ACTIVITY LOGS
CREATE POLICY "Admins view activity logs" ON public.admin_activity_logs
FOR SELECT USING (public.is_admin());

CREATE POLICY "Admins insert activity logs" ON public.admin_activity_logs
FOR INSERT WITH CHECK (public.is_admin());

-- ────────────────────────────────────────────────────────────────────
-- STORAGE BUCKETS SETUP (Run via Supabase Storage API or SQL)
-- ────────────────────────────────────────────────────────────────────
INSERT INTO storage.buckets (id, name, public)
VALUES ('catalogue-originals', 'catalogue-originals', false)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public)
VALUES ('product-images', 'product-images', true)
ON CONFLICT (id) DO NOTHING;

-- Storage RLS:
CREATE POLICY "Admins upload catalogue originals" ON storage.objects
FOR ALL TO authenticated
USING (bucket_id = 'catalogue-originals' AND public.is_admin())
WITH CHECK (bucket_id = 'catalogue-originals' AND public.is_admin());

CREATE POLICY "Public read product images" ON storage.objects
FOR SELECT TO public
USING (bucket_id = 'product-images');

CREATE POLICY "Admins manage product images in storage" ON storage.objects
FOR ALL TO authenticated
USING (bucket_id = 'product-images' AND public.is_admin())
WITH CHECK (bucket_id = 'product-images' AND public.is_admin());
