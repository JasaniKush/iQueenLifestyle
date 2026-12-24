/**
 * buyer-auth.ts — Server-side Buyer Password Hashing & Secure Recovery Token Store
 *
 * Security invariants:
 * - Scrypt key derivation (16-byte random salt, 64-byte derived key)
 * - Constant-time comparison via crypto.timingSafeEqual
 * - Recovery tokens stored only as SHA-256 hashes with 30-minute TTL and single-use enforcement
 * - Never exposes raw tokens or password hashes in logs or API responses
 */

import crypto from 'crypto';
import { isSupabaseConfigured, getServiceSupabase } from '@/lib/supabase';

const RESET_TOKEN_TTL_MS = 30 * 60 * 1000; // 30 minutes

interface InMemoryResetRecord {
  email: string;
  tokenHash: string;
  expiresAt: number;
  usedAt: number | null;
}

const globalBuyerHashes: Map<string, string> =
  (globalThis as any).__iqueen_buyer_hashes || new Map<string, string>();
const globalBuyerResetTokens: Map<string, InMemoryResetRecord> =
  (globalThis as any).__iqueen_buyer_reset_tokens || new Map<string, InMemoryResetRecord>();

if (process.env.NODE_ENV !== 'production') {
  (globalThis as any).__iqueen_buyer_hashes = globalBuyerHashes;
  (globalThis as any).__iqueen_buyer_reset_tokens = globalBuyerResetTokens;
}

export function hashBuyerPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyBuyerPassword(password: string, storedHash: string): boolean {
  if (!password || !storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  try {
    const keyBuf = Buffer.from(keyHex, 'hex');
    const derivedBuf = crypto.scryptSync(password, salt, 64);
    if (keyBuf.length !== derivedBuf.length) return false;
    return crypto.timingSafeEqual(keyBuf, derivedBuf);
  } catch {
    return false;
  }
}

export function validateBuyerPasswordStrength(password: string): {
  valid: boolean;
  error?: string;
} {
  if (typeof password !== 'string' || password.length < 8) {
    return { valid: false, error: 'Password must be at least 8 characters long.' };
  }
  if (password.length > 128) {
    return { valid: false, error: 'Password must be 128 characters or fewer.' };
  }
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return {
      valid: false,
      error: 'Password must include at least one letter and one number.',
    };
  }
  return { valid: true };
}

export function hashRecoveryToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

export async function getStoredBuyerPasswordHash(email: string): Promise<string | null> {
  const cleanEmail = email.trim().toLowerCase();

  if (isSupabaseConfigured()) {
    try {
      const client = getServiceSupabase();
      const { data, error } = await client
        .from('profiles')
        .select('password_hash')
        .ilike('email', cleanEmail)
        .maybeSingle();
      if (!error && data && typeof (data as any).password_hash === 'string' && (data as any).password_hash) {
        globalBuyerHashes.set(cleanEmail, (data as any).password_hash);
        return (data as any).password_hash;
      }
    } catch {
      // Fallback to in-memory store if password_hash column isn't migrated yet
    }
  }

  return globalBuyerHashes.get(cleanEmail) || null;
}

export async function setStoredBuyerPasswordHash(
  email: string,
  passwordHash: string
): Promise<void> {
  const cleanEmail = email.trim().toLowerCase();
  globalBuyerHashes.set(cleanEmail, passwordHash);

  if (isSupabaseConfigured()) {
    try {
      const client = getServiceSupabase();
      await client
        .from('profiles')
        .update({
          password_hash: passwordHash,
          updated_at: new Date().toISOString(),
        })
        .ilike('email', cleanEmail);
    } catch {
      // In-memory store retains hash even if SQL column migration hasn't run yet
    }
  }
}

function getResetSigningSecret(): string {
  return (
    process.env.BUYER_RESET_SECRET?.trim() ||
    process.env.SUPABASE_SECRET_KEY?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.ADMIN_1_HASH?.trim() ||
    'iqueen-buyer-reset-fallback-secret'
  );
}

function signStatelessResetPayload(email: string, expiresAtMs: number): string {
  const nonce = crypto.randomBytes(8).toString('hex');
  const payload = Buffer.from(
    JSON.stringify({ e: email.toLowerCase(), x: expiresAtMs, n: nonce }),
    'utf8'
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getResetSigningSecret())
    .update(payload)
    .digest('base64url');
  return `st_${payload}.${sig}`;
}

function verifyStatelessResetPayload(rawToken: string): {
  valid: boolean;
  email?: string;
  reason?: 'invalid' | 'expired' | 'used';
} {
  if (!rawToken.startsWith('st_')) return { valid: false, reason: 'invalid' };
  const body = rawToken.slice(3);
  const dotIdx = body.indexOf('.');
  if (dotIdx <= 0) return { valid: false, reason: 'invalid' };
  const payload = body.slice(0, dotIdx);
  const sig = body.slice(dotIdx + 1);
  const expectedSig = crypto
    .createHmac('sha256', getResetSigningSecret())
    .update(payload)
    .digest('base64url');

  try {
    const a = Buffer.from(sig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return { valid: false, reason: 'invalid' };
    }
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!parsed?.e || typeof parsed?.x !== 'number') {
      return { valid: false, reason: 'invalid' };
    }
    if (parsed.x <= Date.now()) {
      return { valid: false, reason: 'expired' };
    }
    const tokenHash = hashRecoveryToken(rawToken);
    const mem = globalBuyerResetTokens.get(tokenHash);
    if (mem?.usedAt) {
      return { valid: false, reason: 'used' };
    }
    return { valid: true, email: String(parsed.e).toLowerCase() };
  } catch {
    return { valid: false, reason: 'invalid' };
  }
}

export async function createBuyerResetToken(email: string): Promise<string> {
  const cleanEmail = email.trim().toLowerCase();
  const expiresAtMs = Date.now() + RESET_TOKEN_TTL_MS;
  const expiresAtIso = new Date(expiresAtMs).toISOString();
  let rawToken = crypto.randomBytes(32).toString('hex');
  let persistedInDb = false;

  if (isSupabaseConfigured()) {
    try {
      const client = getServiceSupabase();
      const tokenHash = hashRecoveryToken(rawToken);
      await client
        .from('buyer_password_resets')
        .update({ used_at: new Date().toISOString() })
        .ilike('email', cleanEmail)
        .is('used_at', null);

      const { error } = await client.from('buyer_password_resets').insert({
        email: cleanEmail,
        token_hash: tokenHash,
        expires_at: expiresAtIso,
      });
      if (!error) {
        persistedInDb = true;
      }
    } catch {
      persistedInDb = false;
    }
  }

  // Fallback to signed stateless token if DB table isn't migrated yet
  if (!persistedInDb) {
    rawToken = signStatelessResetPayload(cleanEmail, expiresAtMs);
  }

  const finalHash = hashRecoveryToken(rawToken);
  globalBuyerResetTokens.forEach((rec, key) => {
    if (rec.email === cleanEmail && !rec.usedAt) {
      globalBuyerResetTokens.set(key, { ...rec, usedAt: Date.now() });
    }
  });
  globalBuyerResetTokens.set(finalHash, {
    email: cleanEmail,
    tokenHash: finalHash,
    expiresAt: expiresAtMs,
    usedAt: null,
  });

  return rawToken;
}

export async function verifyBuyerResetToken(rawToken: string): Promise<{
  valid: boolean;
  email?: string;
  reason?: 'invalid' | 'expired' | 'used';
}> {
  const cleaned = String(rawToken || '').trim();
  if (cleaned.startsWith('st_')) {
    return verifyStatelessResetPayload(cleaned);
  }
  if (!/^[a-f0-9]{64}$/i.test(cleaned)) {
    return { valid: false, reason: 'invalid' };
  }
  const tokenHash = hashRecoveryToken(cleaned);

  if (isSupabaseConfigured()) {
    try {
      const client = getServiceSupabase();
      const { data, error } = await client
        .from('buyer_password_resets')
        .select('email, expires_at, used_at')
        .eq('token_hash', tokenHash)
        .maybeSingle();

      if (!error && data) {
        if (data.used_at) return { valid: false, reason: 'used' };
        if (new Date(data.expires_at).getTime() <= Date.now()) {
          return { valid: false, reason: 'expired' };
        }
        return { valid: true, email: String(data.email).toLowerCase() };
      }
    } catch {
      // Fallback to in-memory
    }
  }

  const mem = globalBuyerResetTokens.get(tokenHash);
  if (!mem) return { valid: false, reason: 'invalid' };
  if (mem.usedAt) return { valid: false, reason: 'used' };
  if (mem.expiresAt <= Date.now()) return { valid: false, reason: 'expired' };
  return { valid: true, email: mem.email };
}

export async function consumeBuyerResetToken(rawToken: string): Promise<{
  ok: boolean;
  email?: string;
  reason?: 'invalid' | 'expired' | 'used';
}> {
  const check = await verifyBuyerResetToken(rawToken);
  if (!check.valid || !check.email) {
    return { ok: false, reason: check.reason || 'invalid' };
  }

  const tokenHash = hashRecoveryToken(rawToken.trim());
  const nowIso = new Date().toISOString();

  const mem = globalBuyerResetTokens.get(tokenHash);
  if (mem) {
    globalBuyerResetTokens.set(tokenHash, { ...mem, usedAt: Date.now() });
  } else if (rawToken.trim().startsWith('st_')) {
    globalBuyerResetTokens.set(tokenHash, {
      email: check.email,
      tokenHash,
      expiresAt: Date.now() + RESET_TOKEN_TTL_MS,
      usedAt: Date.now(),
    });
  }

  if (isSupabaseConfigured()) {
    try {
      const client = getServiceSupabase();
      await client
        .from('buyer_password_resets')
        .update({ used_at: nowIso })
        .eq('token_hash', tokenHash)
        .is('used_at', null);
    } catch {
      // Already marked used in memory
    }
  }

  return { ok: true, email: check.email };
}
