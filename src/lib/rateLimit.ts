// Minimal in-memory rate limiter (fixed window per IP).
//
// Good enough for a single-instance portfolio: no Redis, no deps.
// For multi-instance / serverless-at-scale, swap the Map for Upstash Redis —
// the call sites won't change.

import { NextRequest, NextResponse } from "next/server";

interface Bucket {
  count: number;
  resetAt: number; // epoch ms when the window rolls over
}

const buckets = new Map<string, Bucket>();

// Periodically drop expired buckets so the Map doesn't grow forever.
const SWEEP_EVERY = 60_000;
let lastSweep = Date.now();

function sweep(now: number) {
  if (now - lastSweep < SWEEP_EVERY) return;
  lastSweep = now;
  for (const [key, b] of buckets) {
    if (b.resetAt <= now) buckets.delete(key);
  }
}

export function getClientIp(req: NextRequest): string {
  // Trust the first hop of x-forwarded-for behind a proxy (Vercel, nginx).
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "unknown";
}

export interface RateLimitResult {
  ok: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
}

/**
 * Returns whether this key is allowed. `key` is typically `${route}:${ip}`
 * so each route gets its own quota.
 */
export function rateLimit(
  key: string,
  limit: number,
  windowMs: number
): RateLimitResult {
  const now = Date.now();
  sweep(now);

  const bucket = buckets.get(key);

  if (!bucket || bucket.resetAt <= now) {
    const fresh: Bucket = { count: 1, resetAt: now + windowMs };
    buckets.set(key, fresh);
    return { ok: true, limit, remaining: limit - 1, resetAt: fresh.resetAt };
  }

  bucket.count += 1;
  const remaining = Math.max(0, limit - bucket.count);
  return { ok: bucket.count <= limit, limit, remaining, resetAt: bucket.resetAt };
}

/**
 * Convenience wrapper for route handlers. If over the limit, returns a ready
 * 429 response; otherwise returns null and you proceed. Always attaches
 * rate-limit headers to whatever response is sent.
 */
export function enforceRateLimit(
  req: NextRequest,
  opts: { route: string; limit: number; windowMs: number }
): NextResponse | null {
  const ip = getClientIp(req);
  const result = rateLimit(`${opts.route}:${ip}`, opts.limit, opts.windowMs);

  if (!result.ok) {
    const retryAfter = Math.ceil((result.resetAt - Date.now()) / 1000);
    return NextResponse.json(
      { message: "Слишком много запросов. Сбавьте темп и попробуйте чуть позже." },
      {
        status: 429,
        headers: {
          "Retry-After": String(retryAfter),
          "X-RateLimit-Limit": String(result.limit),
          "X-RateLimit-Remaining": "0",
          "X-RateLimit-Reset": String(Math.ceil(result.resetAt / 1000)),
        },
      }
    );
  }

  return null;
}
