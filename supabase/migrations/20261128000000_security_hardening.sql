-- ====================================================================
-- iQueen Lifestyle — Security Hardening Migration
-- ====================================================================

-- 1. Prevent privilege escalation: handle_new_user trigger MUST always force role = 'buyer'
-- Even if an attacker passes {"role": "admin"} in raw_user_meta_data
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, user_id, email, full_name, role, buyer_status, status)
  VALUES (
    new.id,
    new.id,
    new.email,
    COALESCE(new.raw_user_meta_data->>'full_name', new.email),
    'buyer',          -- HARDCODED: Public registration NEVER creates an admin
    'pending',        -- HARDCODED: Wholesale buyer status must be approved by admin
    'pending'
  )
  ON CONFLICT (email) DO UPDATE SET
    user_id = EXCLUDED.user_id,
    updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Verify RLS is enabled on all critical tables
ALTER TABLE IF EXISTS public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.enquiry_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.catalogue_uploads ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.site_settings ENABLE ROW LEVEL SECURITY;

-- 3. Storage bucket hardening:
-- Ensure catalogue-originals is private (only admins can download raw vendor catalogues)
UPDATE storage.buckets
SET public = false
WHERE id = 'catalogue-originals';

-- Ensure product-images is public read-only
UPDATE storage.buckets
SET public = true
WHERE id = 'product-images';
