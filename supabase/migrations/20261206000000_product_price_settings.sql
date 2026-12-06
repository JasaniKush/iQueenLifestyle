-- ====================================================================
-- iQueen Lifestyle — Per-Product Wholesale Price & Visibility Toggle
-- Migration: 20261206000000_product_price_settings.sql
-- ====================================================================

ALTER TABLE IF EXISTS public.products
    ADD COLUMN IF NOT EXISTS wholesale_price TEXT,
    ADD COLUMN IF NOT EXISTS price_currency TEXT DEFAULT 'INR',
    ADD COLUMN IF NOT EXISTS show_price BOOLEAN NOT NULL DEFAULT FALSE;
