-- Buyer Password Hashing & Secure Password Recovery Tokens
-- Adds optional password_hash on public.profiles and creates public.buyer_password_resets

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS password_hash TEXT;

CREATE TABLE IF NOT EXISTS public.buyer_password_resets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_buyer_password_resets_email
  ON public.buyer_password_resets (LOWER(email));

CREATE INDEX IF NOT EXISTS idx_buyer_password_resets_expires
  ON public.buyer_password_resets (expires_at);

ALTER TABLE public.buyer_password_resets ENABLE ROW LEVEL SECURITY;

-- Service role only (no direct client access)
DROP POLICY IF EXISTS "No direct public access to buyer_password_resets" ON public.buyer_password_resets;
CREATE POLICY "No direct public access to buyer_password_resets"
  ON public.buyer_password_resets
  FOR ALL
  USING (false)
  WITH CHECK (false);
