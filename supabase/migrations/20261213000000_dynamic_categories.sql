-- Dynamic Category Management for iQueen Lifestyle
-- Creates public.categories table, seeds the 7 default categories, adds products.category_id FK,
-- normalizes legacy category names, and applies RLS policies aligned with existing admin tables.

CREATE TABLE IF NOT EXISTS public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT true,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enforce case-insensitive uniqueness on category name
CREATE UNIQUE INDEX IF NOT EXISTS idx_categories_name_lower
  ON public.categories (LOWER(name));

CREATE INDEX IF NOT EXISTS idx_categories_active_order
  ON public.categories (is_active, display_order, created_at);

-- Add optional foreign key on products without breaking existing text category usage
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_products_category_id
  ON public.products (category_id);

-- Seed the 7 initial categories safely
INSERT INTO public.categories (id, name, slug, description, image_url, is_active, display_order)
VALUES
  ('11111111-1111-4111-8111-111111111101', 'Dresses', 'dresses', 'Contemporary Western dresses tailored for wholesale & international retail.', '', true, 1),
  ('11111111-1111-4111-8111-111111111102', 'Co-ord Sets', 'co-ord-sets', 'Coordinated two-piece sets in premium textured & woven fabrics.', '', true, 2),
  ('11111111-1111-4111-8111-111111111103', 'Tops', 'tops', 'Elevated fashion tops, fitted silhouettes, and boutique blouses.', '', true, 3),
  ('11111111-1111-4111-8111-111111111104', 'Shirts', 'shirts', 'Tailored women''s shirts, resort shirts, and structured poplin styles.', '', true, 4),
  ('11111111-1111-4111-8111-111111111105', 'Jumpsuits', 'jumpsuits', 'One-piece jumpsuits and utility silhouettes for wholesale assortments.', '', true, 5),
  ('11111111-1111-4111-8111-111111111106', 'Outerwear', 'outerwear', 'Structured blazers, trenches, and trans-seasonal jackets.', '', true, 6),
  ('11111111-1111-4111-8111-111111111107', 'Skirts & Trousers', 'skirts-trousers', 'Wide-leg tailored trousers and modern boutique skirts.', '', true, 7)
ON CONFLICT (slug) DO NOTHING;

-- Normalize legacy category names on existing products
UPDATE public.products
SET category = 'Tops'
WHERE LOWER(TRIM(category)) IN ('tops & blouses', 'tops and blouses');

UPDATE public.products
SET category = 'Shirts'
WHERE LOWER(TRIM(category)) IN ('tops & shirts', 'tops and shirts');

-- Backfill products.category_id where matching category name exists
UPDATE public.products p
SET category_id = c.id
FROM public.categories c
WHERE LOWER(TRIM(p.category)) = LOWER(TRIM(c.name))
  AND (p.category_id IS NULL OR p.category_id <> c.id);

-- Row Level Security
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view categories" ON public.categories;
CREATE POLICY "Public can view categories"
  ON public.categories
  FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Admins manage categories" ON public.categories;
CREATE POLICY "Admins manage categories"
  ON public.categories
  FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());
