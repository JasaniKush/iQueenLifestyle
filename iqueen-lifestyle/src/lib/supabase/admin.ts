import { createClient } from '@supabase/supabase-js';

// Service role client - bypasses RLS for server-side admin operations
// SUPABASE_SERVICE_ROLE_KEY must never be committed to client-side code or exposed publicly.
export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  },
);

export type AdminResult<T> =
  | { success: true; data: T }
  | { success: false; error: string };

export type AdminActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string; code?: string };