/**
 * rate-limit.ts — Simple in-memory sliding-window rate limiter for iQueen Lifestyle.
 *
 * Usage:
 *   const result = await rateLimit(request, { key: 'login', limit: 5, windowMs: 60_000 });
 *   if (!result.ok) return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
 */

interface RequestRecord {
  count: number;
  resetAt: number;
}

const store = new Map<string, RequestRecord>();

/** Prune expired entries to avoid unbounded memory growth */
function prune() {
  const now = Date.now();
  store.forEach((record, key) => {
    if (record.resetAt < now) store.delete(key);
  });
}

export interface RateLimitOptions {
  /** Namespace for this limiter, e.g. 'login', 'ai-upload' */
  key: string;
  /** Maximum requests allowed per window */
  limit: number;
  /** Window duration in milliseconds */
  windowMs: number;
}

export interface RateLimitResult {
  ok: boolean;
  remaining: number;
  resetAt: number;
}

/**
 * Check whether the request is within rate limits.
 * Uses IP address (from x-forwarded-for or x-real-ip headers) as the identifier.
 */
export function rateLimit(request: Request, options: RateLimitOptions): RateLimitResult {
  prune();

  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
    request.headers.get('x-real-ip') ||
    'unknown';

  const storeKey = `${options.key}:${ip}`;
  const now = Date.now();

  let record = store.get(storeKey);
  if (!record || record.resetAt < now) {
    record = { count: 0, resetAt: now + options.windowMs };
    store.set(storeKey, record);
  }

  record.count += 1;
  const remaining = Math.max(0, options.limit - record.count);
  const ok = record.count <= options.limit;

  return { ok, remaining, resetAt: record.resetAt };
}
