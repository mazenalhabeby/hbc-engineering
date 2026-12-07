import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { allow, bodyKind, clientIp, crossOrigin, guard, tooLarge } from "@/lib/server/security";

const req = (headers: Record<string, string> = {}) =>
  new NextRequest("http://localhost/api/x", { method: "POST", headers });

describe("allow (sliding-window rate limiter)", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("allows up to the limit, then blocks", () => {
    const k = "t1";
    expect([1, 2, 3].map(() => allow(k, 3, 1000))).toEqual([true, true, true]);
    expect(allow(k, 3, 1000)).toBe(false);
  });
  it("frees capacity once the window has passed", () => {
    const k = "t2";
    allow(k, 1, 1000);
    expect(allow(k, 1, 1000)).toBe(false);
    vi.advanceTimersByTime(1001);
    expect(allow(k, 1, 1000)).toBe(true);
  });
  it("tracks keys independently", () => {
    allow("a", 1, 1000);
    expect(allow("b", 1, 1000)).toBe(true);
  });
});

describe("guard", () => {
  it("limits per IP", () => {
    const r = req({ "x-forwarded-for": "10.0.0.1" });
    const results = Array.from({ length: 6 }, (_, i) => guard(r, "g1", `u${i}@x.de`));
    expect(results.slice(0, 5).every((x) => x === null)).toBe(true);
    expect(results[5]?.status).toBe(429);
  });
  it("limits per recipient so one inbox can't be flooded from many IPs", () => {
    const hits = Array.from({ length: 4 }, (_, i) => guard(req({ "x-forwarded-for": `10.1.0.${i}` }), "g2", "victim@x.de"));
    expect(hits.slice(0, 3).every((x) => x === null)).toBe(true);
    expect(hits[3]?.status).toBe(429);
  });
});

describe("clientIp", () => {
  it("prefers the first x-forwarded-for entry", () => {
    // left-most entries are client-controlled: only the proxy-added right-most one counts
    expect(clientIp(req({ "x-forwarded-for": "1.2.3.4, 5.6.7.8" }))).toBe("5.6.7.8");
    expect(clientIp(req({ "cf-connecting-ip": "8.8.4.4", "x-real-ip": "172.70.1.1", "x-forwarded-for": "6.6.6.6, 8.8.4.4" }))).toBe("8.8.4.4");
    expect(clientIp(req({ "x-real-ip": "9.9.9.9" }))).toBe("9.9.9.9");
    expect(clientIp(req())).toBe("unknown");
  });
});

describe("tooLarge", () => {
  it("rejects bodies above the limit based on Content-Length", () => {
    expect(tooLarge(req({ "content-length": "200000" }), 100_000)?.status).toBe(413);
    expect(tooLarge(req({ "content-length": "100" }), 100_000)).toBeNull();
    expect(tooLarge(req(), 100_000)?.status).toBe(411); // no Content-Length: size unknown
    expect(tooLarge(req({ "content-length": "abc" }), 100_000)?.status).toBe(413);
  });
});

describe("crossOrigin", () => {
  it("allows same-site and missing Origin, blocks other sites and garbage", () => {
    expect(crossOrigin(req({ host: "localhost", origin: "http://localhost" }))).toBeNull();
    expect(crossOrigin(req())).toBeNull();
    expect(crossOrigin(req({ host: "localhost", origin: "https://evil.example" }))?.status).toBe(403);
    expect(crossOrigin(req({ host: "localhost", origin: "null" }))?.status).toBe(403);
  });
});

describe("bodyKind", () => {
  it("maps content types to the accepted kinds and refuses the rest", () => {
    expect(bodyKind(req({ "content-type": "application/json; charset=utf-8" }), ["form", "json"])).toBe("json");
    expect(bodyKind(req({ "content-type": "multipart/form-data; boundary=x" }), ["form"])).toBe("form");
    expect(bodyKind(req({ "content-type": "application/json" }), ["form"])).toBeNull();
    expect(bodyKind(req({ "content-type": "text/plain" }), ["form", "json"])).toBeNull();
  });
});
