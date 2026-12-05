-- ====================================================================
-- iQueen Lifestyle — Admin Activity Monitoring, Audit Logs & Sessions
-- Migration: 20261205000000_admin_audit_monitoring.sql
-- ====================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ────────────────────────────────────────────────────────────────────
-- 1. EXTEND EXISTING admin_activity_logs TABLE SAFELY (PRESERVE HISTORY)
-- ────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.admin_activity_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    admin_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    action TEXT NOT NULL DEFAULT 'EVENT',
    entity_type TEXT NOT NULL DEFAULT 'system',
    entity_id TEXT NOT NULL DEFAULT '',
    details JSONB DEFAULT '{}'::jsonb,
    ip_address TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.admin_activity_logs
    ADD COLUMN IF NOT EXISTS actor_admin_id TEXT,
    ADD COLUMN IF NOT EXISTS admin_name TEXT,
    ADD COLUMN IF NOT EXISTS admin_email TEXT,
    ADD COLUMN IF NOT EXISTS session_id UUID,
    ADD COLUMN IF NOT EXISTS activity_type TEXT,
    ADD COLUMN IF NOT EXISTS activity_description TEXT,
    ADD COLUMN IF NOT EXISTS entity_name TEXT,
    ADD COLUMN IF NOT EXISTS old_values JSONB DEFAULT '{}'::jsonb,
    ADD COLUMN IF NOT EXISTS new_values JSONB DEFAULT '{}'::jsonb,
    ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}'::jsonb,
    ADD COLUMN IF NOT EXISTS event_key TEXT,
    ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'success',
    ADD COLUMN IF NOT EXISTS notification_status TEXT DEFAULT 'pending',
    ADD COLUMN IF NOT EXISTS notification_provider TEXT,
    ADD COLUMN IF NOT EXISTS notification_message_id TEXT,
    ADD COLUMN IF NOT EXISTS notification_error TEXT,
    ADD COLUMN IF NOT EXISTS notification_attempts INTEGER DEFAULT 0,
    ADD COLUMN IF NOT EXISTS notification_sent_at TIMESTAMPTZ;

-- Unique constraint for idempotent event tracking & duplicate prevention
CREATE UNIQUE INDEX IF NOT EXISTS idx_admin_activity_logs_event_key
    ON public.admin_activity_logs (event_key)
    WHERE event_key IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_admin_activity_logs_created_at
    ON public.admin_activity_logs (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_admin_activity_logs_actor
    ON public.admin_activity_logs (actor_admin_id);

CREATE INDEX IF NOT EXISTS idx_admin_activity_logs_type
    ON public.admin_activity_logs (activity_type);

CREATE INDEX IF NOT EXISTS idx_admin_activity_logs_notif_status
    ON public.admin_activity_logs (notification_status);

-- ────────────────────────────────────────────────────────────────────
-- 2. ADMIN SESSIONS TABLE (Login, Heartbeat, Explicit Logout & Expiry)
-- ────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.admin_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    admin_id TEXT NOT NULL,
    admin_name TEXT NOT NULL,
    admin_email TEXT NOT NULL,
    session_token_hash TEXT NOT NULL UNIQUE,
    login_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    logout_at TIMESTAMPTZ,
    last_activity_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMPTZ NOT NULL,
    session_duration_seconds INTEGER,
    logout_type TEXT CHECK (logout_type IN ('explicit_logout', 'session_expiry', 'forced_logout')),
    session_status TEXT NOT NULL DEFAULT 'active' CHECK (session_status IN ('active', 'ended', 'expired')),
    device_information TEXT,
    browser_information TEXT,
    ip_address TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_admin_sessions_admin_id
    ON public.admin_sessions (admin_id);

CREATE INDEX IF NOT EXISTS idx_admin_sessions_status
    ON public.admin_sessions (session_status);

CREATE INDEX IF NOT EXISTS idx_admin_sessions_login_at
    ON public.admin_sessions (login_at DESC);

-- ────────────────────────────────────────────────────────────────────
-- 3. NOTIFICATION SETTINGS TABLE (Owner-only configuration)
-- ────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.admin_notification_settings (
    id TEXT PRIMARY KEY DEFAULT 'default',
    notification_email TEXT NOT NULL DEFAULT 'trendle196@gmail.com',
    notify_on_login BOOLEAN NOT NULL DEFAULT TRUE,
    notify_on_logout BOOLEAN NOT NULL DEFAULT TRUE,
    notify_on_product_changes BOOLEAN NOT NULL DEFAULT TRUE,
    notify_on_catalogue_changes BOOLEAN NOT NULL DEFAULT TRUE,
    notify_on_buyer_changes BOOLEAN NOT NULL DEFAULT TRUE,
    notify_on_order_changes BOOLEAN NOT NULL DEFAULT TRUE,
    notify_on_security_changes BOOLEAN NOT NULL DEFAULT TRUE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.admin_notification_settings (id, notification_email)
VALUES ('default', 'trendle196@gmail.com')
ON CONFLICT (id) DO NOTHING;

-- ────────────────────────────────────────────────────────────────────
-- 4. ROW LEVEL SECURITY (Owner-Only Audit Read, Append-Only Server Write)
-- ────────────────────────────────────────────────────────────────────
ALTER TABLE public.admin_activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_notification_settings ENABLE ROW LEVEL SECURITY;

-- Owner-level admin check helper
CREATE OR REPLACE FUNCTION public.is_owner_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE (id = auth.uid() OR user_id = auth.uid())
      AND role = 'admin'
      AND lower(email) IN ('kush.admin@iqueenlifestyle.com', 'trendle196@gmail.com')
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Remove old permissive admin policies on admin_activity_logs
DROP POLICY IF EXISTS "Admins view activity logs" ON public.admin_activity_logs;
DROP POLICY IF EXISTS "Admins insert activity logs" ON public.admin_activity_logs;
DROP POLICY IF EXISTS "Owner views activity logs" ON public.admin_activity_logs;

-- Only owner-level admins can read audit logs; NO UPDATE or DELETE allowed for any client
CREATE POLICY "Owner views activity logs"
    ON public.admin_activity_logs
    FOR SELECT
    TO authenticated
    USING (public.is_owner_admin());

-- Only owner-level admins can view session history
DROP POLICY IF EXISTS "Owner views admin sessions" ON public.admin_sessions;
CREATE POLICY "Owner views admin sessions"
    ON public.admin_sessions
    FOR SELECT
    TO authenticated
    USING (public.is_owner_admin());

-- Only owner-level admins can manage notification settings
DROP POLICY IF EXISTS "Owner manages notification settings" ON public.admin_notification_settings;
CREATE POLICY "Owner manages notification settings"
    ON public.admin_notification_settings
    FOR ALL
    TO authenticated
    USING (public.is_owner_admin())
    WITH CHECK (public.is_owner_admin());
