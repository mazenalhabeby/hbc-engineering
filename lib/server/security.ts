import { NextRequest, NextResponse } from "next/server";

/** Escape a value for safe interpolation into HTML (text nodes and quoted attributes). */
export function esc(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Clean a user-supplied string: coerce to string, drop control characters
 * (keeping newlines/tabs only when `multiline`), trim, and cap the length.
 * Single-line values can never contain CR/LF, so they are safe in email headers.
 */
export function clean(value: unknown, max: number, multiline = false): string {
  if (typeof value !== "string") return "";
  const stripped = value.replace(multiline ? /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g : /[\u0000-\u001F\u007F]/g, " ");
  return stripped.trim().slice(0, max);
}

const EMAIL_RE = /^[^\s@<>"',;:]+@[^\s@<>"',;:]+\.[^\s@<>"',;:]{2,}$/;
export function isEmail(value: string): boolean {
  return value.length <= 254 && EMAIL_RE.test(value);
}

/** Only allow http(s) URLs (blocks javascript:, data:, etc.). Returns "" if invalid. */
export function safeUrl(value: string): string {
  try {
    const u = new URL(value);
    return u.protocol === "http:" || u.protocol === "https:" ? u.toString().slice(0, 500) : "";
  } catch {
    return "";
  }
}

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
