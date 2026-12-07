import { NextRequest, NextResponse } from "next/server";

export { esc, clean, isEmail, safeUrl } from "@/lib/sanitize";

/**
 * Client IP for rate limiting. Production runs behind Cloudflare -> nginx -> app:
 * - `cf-connecting-ip` is set by Cloudflare to the visitor's address (a visitor's own value is overwritten);
 * - `x-real-ip` is nginx's $remote_addr (the peer that connected to nginx);
 * - in `x-forwarded-for` only the right-most entry is added by our own proxy; entries to its left come
 *   from the client and can be forged, so the left-most entry is never used.
 * `cf-connecting-ip` can be trusted because nginx only accepts connections from Cloudflare's IP ranges
 * (`if ($from_cloudflare = 0) { return 444; }` in the server's hbc-engineering site config, since
 * 2026-12-07). If that gate is ever removed, a direct visitor could forge this header.
 */
export function clientIp(request: NextRequest): string {
  const h = request.headers;
  const fwd = h.get("x-forwarded-for")?.split(",").map((s) => s.trim()).filter(Boolean);
  return (h.get("cf-connecting-ip") || h.get("x-real-ip") || fwd?.at(-1) || "unknown").trim();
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

/**
 * Reject oversized request bodies before reading them. A body without Content-Length
 * (chunked upload) is refused too, since its size can't be checked up front; browsers
 * always send the header for fetch() and form posts.
 */
export function tooLarge(request: NextRequest, maxBytes: number): NextResponse | null {
  const raw = request.headers.get("content-length");
  if (raw === null) return NextResponse.json({ error: "Content-Length required" }, { status: 411 });
  const len = Number(raw);
  return !Number.isFinite(len) || len > maxBytes
    ? NextResponse.json({ error: "Payload too large" }, { status: 413 })
    : null;
}

/**
 * Block cross-site form posts: when a browser sends an Origin header it must be this site.
 * Requests without Origin (server-to-server, old clients) are allowed; the rate limits still apply.
 */
export function crossOrigin(request: NextRequest): NextResponse | null {
  const origin = request.headers.get("origin");
  if (!origin) return null;
  let host: string;
  try {
    host = new URL(origin).host;
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const allowed = new Set([request.headers.get("host"), request.headers.get("x-forwarded-host"), request.nextUrl.host]);
  return allowed.has(host) ? null : NextResponse.json({ error: "Forbidden" }, { status: 403 });
}

export type BodyKind = "form" | "json";
const KIND_TYPES: Record<BodyKind, string[]> = {
  form: ["multipart/form-data", "application/x-www-form-urlencoded"],
  json: ["application/json"],
};

/** Which accepted body kind the request declares, or null (so text/plain "simple requests" are refused). */
export function bodyKind(request: NextRequest, accepted: BodyKind[]): BodyKind | null {
  const type = (request.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
  return accepted.find((k) => KIND_TYPES[k].includes(type)) ?? null;
}

/** Common checks for every form endpoint: same origin, size, content type. */
export function checkRequest(
  request: NextRequest,
  maxBytes: number,
  accepted: BodyKind[] = ["form"]
): { response: NextResponse } | { kind: BodyKind } {
  const blocked = crossOrigin(request) ?? tooLarge(request, maxBytes);
  if (blocked) return { response: blocked };
  const kind = bodyKind(request, accepted);
  if (!kind) return { response: NextResponse.json({ error: "Unsupported content type" }, { status: 415 }) };
  return { kind };
}
