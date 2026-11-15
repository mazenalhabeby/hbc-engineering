import { NextRequest, NextResponse } from "next/server";

export { esc, clean, isEmail, safeUrl } from "@/lib/sanitize";

/** Client IP as seen by the reverse proxy. */
export function clientIp(request: NextRequest): string {
  const fwd = request.headers.get("x-forwarded-for");
  return (fwd?.split(",")[0] || request.headers.get("x-real-ip") || "unknown").trim();
}

// ---- In-memory sliding-window rate limiter (single-instance deployment). ----
const buckets = new Map<string, number[]>();

/** Returns true when the call is allowed, false when `key` exceeded `limit` per `windowMs`. */
export function allow(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const hits = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (hits.length >= limit) {
    buckets.set(key, hits);
    return false;
  }
  hits.push(now);
  buckets.set(key, hits);
  if (buckets.size > 5000) {
    for (const [k, v] of buckets) if (!v.some((t) => now - t < windowMs)) buckets.delete(k);
  }
  return true;
}

export const tooMany = () =>
  NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 });

/** Per-IP limit for a route, plus a per-recipient limit so we can't be used to spam one inbox. */
export function guard(
  request: NextRequest,
  route: string,
  recipient?: string,
  ipLimit = 5,
  windowMs = 60 * 60 * 1000
): NextResponse | null {
  if (!allow(`${route}:ip:${clientIp(request)}`, ipLimit, windowMs)) return tooMany();
  if (recipient && !allow(`${route}:to:${recipient.toLowerCase()}`, 3, windowMs)) return tooMany();
  return null;
}

/** Reject oversized request bodies early (based on Content-Length). */
export function tooLarge(request: NextRequest, maxBytes: number): NextResponse | null {
  const len = Number(request.headers.get("content-length") ?? 0);
  return len > maxBytes
    ? NextResponse.json({ error: "Payload too large" }, { status: 413 })
    : null;
}
