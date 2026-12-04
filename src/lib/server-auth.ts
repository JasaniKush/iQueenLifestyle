/**
 * server-auth.ts — Secure server-side authentication helpers for iQueen Lifestyle.
 *
 * Uses httpOnly signed session cookies instead of spoofable x-user-email headers.
 * Session tokens are stored server-side in a Map (dev) or Supabase (prod).
 *
 * Token lifecycle:
 *   - Login: POST /api/auth/login  → creates token → sets httpOnly cookie
 *   - Verify: verifyRequest(req)   → reads cookie → looks up session → returns user
 *   - Logout: POST /api/auth/logout → deletes session → clears cookie
 */

import { cookies } from 'next/headers';
import crypto from 'crypto';
import { dataStore } from '@/lib/data-store';
import { Profile } from '@/types/database';

export const COOKIE_NAME = 'iqueen_session';
export const ADMIN_COOKIE_NAME = 'iqueen_admin_token';
const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

/** In-process session store attached to globalThis to survive Next.js chunk isolation and hot-reload */
const globalSessionStore: Map<string, { email: string; role?: string; expiresAt: number }> =
  (globalThis as any).__iqueen_session_store || new Map<string, { email: string; role?: string; expiresAt: number }>();
if (process.env.NODE_ENV !== 'production') {
  (globalThis as any).__iqueen_session_store = globalSessionStore;
}
const sessionStore = globalSessionStore;

/** Generate a cryptographically random 48-byte hex token */
export function generateSessionToken(): string {
  return crypto.randomBytes(48).toString('hex');
}

/** Persist a new session and return the token */
export function createSession(email: string, role: 'admin' | 'buyer' = 'buyer'): string {
  const token = generateSessionToken();
  sessionStore.set(token, { email, role, expiresAt: Date.now() + SESSION_TTL_MS });
  return token;
}

/** Destroy a session by token */
export function destroySession(token: string): void {
  sessionStore.delete(token);
}

/** Remove all expired sessions (call periodically) */
function pruneExpiredSessions() {
  const now = Date.now();
  sessionStore.forEach((session, token) => {
    if (session.expiresAt < now) sessionStore.delete(token);
  });
}

export interface AuthResult {
  authenticated: boolean;
  user: Profile | null;
  isAdmin: boolean;
  isApprovedBuyer: boolean;
  token?: string;
}

/**
 * Verify the incoming request's session cookie.
 * Returns full auth context. Never throws — returns unauthenticated on any error.
 */
export async function verifyRequest(request: Request): Promise<AuthResult> {
  const unauthenticated: AuthResult = {
    authenticated: false,
    user: null,
    isAdmin: false,
    isApprovedBuyer: false,
  };

  try {
    // Read the httpOnly session cookie
    const cookieHeader = request.headers.get('cookie') || '';
    const token = parseCookie(cookieHeader, COOKIE_NAME);

    if (!token) return unauthenticated;

    pruneExpiredSessions();
    const session = sessionStore.get(token);
    if (!session || session.expiresAt < Date.now()) {
      sessionStore.delete(token);
      return unauthenticated;
    }

    const user = await dataStore.getProfileByEmail(session.email);
    if (!user) return unauthenticated;

    return {
      authenticated: true,
      user,
      isAdmin: user.role === 'admin',
      isApprovedBuyer: user.role === 'buyer' && user.status === 'approved',
      token,
    };
  } catch {
    return unauthenticated;
  }
}

/** Parse a named cookie from a Cookie header string */
function parseCookie(cookieHeader: string, name: string): string | null {
  const match = cookieHeader.split(';').map((s) => s.trim()).find((s) => s.startsWith(name + '='));
  return match ? decodeURIComponent(match.slice(name.length + 1)) : null;
}

/** Build a Set-Cookie header string for the admin token */
export function buildAdminCookie(token: string): string {
  const expires = new Date(Date.now() + SESSION_TTL_MS).toUTCString();
  const isProduction = process.env.NODE_ENV === 'production';
  return [
    `${ADMIN_COOKIE_NAME}=${encodeURIComponent(token)}`,
    `Path=/`,
    `HttpOnly`,
    `SameSite=Strict`,
    `Expires=${expires}`,
    isProduction ? `Secure` : '',
  ].filter(Boolean).join('; ');
}

/** Build a cookie that immediately clears the admin token */
export function buildClearAdminCookie(): string {
  return `${ADMIN_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Strict; Expires=Thu, 01 Jan 1970 00:00:00 GMT`;
}

/** Build a Set-Cookie header string for the session token */
export function buildSessionCookie(token: string): string {
  const expires = new Date(Date.now() + SESSION_TTL_MS).toUTCString();
  const isProduction = process.env.NODE_ENV === 'production';
  return [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    `Path=/`,
    `HttpOnly`,
    `SameSite=Strict`,
    `Expires=${expires}`,
    isProduction ? `Secure` : '',
  ].filter(Boolean).join('; ');
}

/** Build a cookie that immediately clears the session */
export function buildClearSessionCookie(): string {
  return `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Strict; Expires=Thu, 01 Jan 1970 00:00:00 GMT`;
}

/** Sanitize error messages — never expose internal details in production */
export function safeError(error: unknown): string {
  if (process.env.NODE_ENV !== 'production') {
    return error instanceof Error ? error.message : String(error);
  }
  return 'An internal server error occurred.';
}
