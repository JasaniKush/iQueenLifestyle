-- Dynamic Homepage Hero Slider & Settings for iQueen Lifestyle

CREATE TABLE IF NOT EXISTS public.hero_slides (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  image_url TEXT NOT NULL,
  mobile_image_url TEXT NOT NULL DEFAULT '',
  heading TEXT NOT NULL DEFAULT '',
  subtitle TEXT NOT NULL DEFAULT '',
  cta_text TEXT NOT NULL DEFAULT '',
  cta_url TEXT NOT NULL DEFAULT '',
  secondary_cta_text TEXT NOT NULL DEFAULT '',
  secondary_cta_url TEXT NOT NULL DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT true,
  display_order INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_hero_slides_active_order
  ON public.hero_slides (is_active, display_order, created_at);

CREATE TABLE IF NOT EXISTS public.hero_slider_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  autoplay_interval_seconds INTEGER NOT NULL DEFAULT 5 CHECK (autoplay_interval_seconds BETWEEN 2 AND 30),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.hero_slider_settings (id, autoplay_interval_seconds)
VALUES ('default', 5)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.hero_slides (
  id,
  image_url,
  mobile_image_url,
  heading,
  subtitle,
  cta_text,
  cta_url,
  secondary_cta_text,
  secondary_cta_url,
  is_active,
  display_order
)
VALUES
  (
    '22222222-2222-4222-8222-222222222201',
    '/hero-campaign.webp',
    '/hero-campaign-mobile.webp',
    'Tailored for the World. Fashion Beyond Borders.',
    'Direct factory manufacturing of premium women''s Western wear for global boutique chains, retail distributors, and private labels. Combined wholesale MOQ of 100 pieces across complete orders.',
    'Explore Catalogue',
    '/catalogue',
    'Wholesale Buyer Registration',
    '/register',
    true,
    1
  ),
  (
    '22222222-2222-4222-8222-222222222202',
    '/hero-slide-2.jpg',
    '/hero-slide-2-mobile.jpg',
    'Refined Tailoring & Contemporary Silhouettes',
    'Precision-crafted shirts, structured separates, and modern wholesale collections engineered for global retail buyers.',
    'Explore Catalogue',
    '/catalogue',
    'View Collections',
    '/collections',
    true,
    2
  ),
  (
    '22222222-2222-4222-8222-222222222203',
    '/hero-slide-3.jpg',
    '/hero-slide-3-mobile.jpg',
    'Statement Western Wear for Global Boutiques',
    'Curated seasonal drops, textured outerwear, and contemporary dresses with a 100-piece combined cart MOQ.',
    'Explore Catalogue',
    '/catalogue',
    'Contact Export Desk',
    '/contact',
    true,
    3
  )
ON CONFLICT (id) DO NOTHING;

ALTER TABLE public.hero_slides ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hero_slider_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view hero slides" ON public.hero_slides;
CREATE POLICY "Public can view hero slides"
  ON public.hero_slides
  FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Admins manage hero slides" ON public.hero_slides;
CREATE POLICY "Admins manage hero slides"
  ON public.hero_slides
  FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Public can view hero slider settings" ON public.hero_slider_settings;
CREATE POLICY "Public can view hero slider settings"
  ON public.hero_slider_settings
  FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Admins manage hero slider settings" ON public.hero_slider_settings;
CREATE POLICY "Admins manage hero slider settings"
  ON public.hero_slider_settings
  FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());
