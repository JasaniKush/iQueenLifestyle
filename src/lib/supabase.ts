/**
 * Supabase Client Configurations for iQueen Lifestyle
 *
 * Requirements:
 * - Public/browser client: uses NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (or NEXT_PUBLIC_SUPABASE_ANON_KEY).
 * - Server/admin client: uses SUPABASE_URL (or NEXT_PUBLIC_SUPABASE_URL) and SUPABASE_SECRET_KEY (or SUPABASE_SERVICE_ROLE_KEY).
 * - Never expose secret keys in browser bundles.
 * - Graceful fallback / validation checks.
 */

import { createClient } from '@supabase/supabase-js';

// Browser-safe environment variables
const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  process.env.SUPABASE_URL ||
  '';

const supabasePublishableKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  '';

/**
 * Checks whether valid Supabase configuration is present.
 */
export const isSupabaseConfigured = (): boolean => {
  return (
    Boolean(supabaseUrl) &&
    Boolean(supabasePublishableKey) &&
    !supabaseUrl.includes('mock.supabase.co') &&
    !supabasePublishableKey.includes('mock-anon-key')
  );
};

/**
 * Browser-accessible Supabase client (Row Level Security applies according to session)
 */
export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabasePublishableKey || 'placeholder-publishable-key',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  }
);

/**
 * Trusted server-side Supabase client using Service Role / Secret Key.
 * MUST ONLY be called in server environments (API routes, server actions, server components).
 * Bypasses RLS for trusted administrative operations (user provisioning, system logs, AI job updates).
 */
export const getServiceSupabase = () => {
  if (typeof window !== 'undefined') {
    throw new Error('SECURITY VIOLATION: getServiceSupabase() must never be executed on the client-side.');
  }

  const serverUrl =
    process.env.SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    supabaseUrl;

  const serverSecretKey =
    process.env.SUPABASE_SECRET_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    supabasePublishableKey;

  if (!serverUrl || !serverSecretKey) {
    throw new Error('Supabase server configuration missing: SUPABASE_URL or SUPABASE_SECRET_KEY is not defined.');
  }

  return createClient(serverUrl, serverSecretKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
};
