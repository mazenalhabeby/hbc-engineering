import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const sendMail = vi.hoisted(() => vi.fn());
vi.mock("@/lib/server/mail", async (orig) => ({
  ...(await orig<typeof import("@/lib/server/mail")>()),
  getTransporter: () => ({ sendMail }),
}));

import { POST as contact } from "@/app/api/contact/route";
import { POST as newsletter } from "@/app/api/newsletter/route";
import { POST as corporate } from "@/app/api/corporate/route";
import { POST as apply } from "@/app/api/apply/route";

let ipCounter = 0;
const nextIp = () => `203.0.113.${++ipCounter}`; // unique per request: no rate-limit crosstalk

/** Build a request the way a browser sends it: serialised body plus Content-Type and Content-Length. */
const send = async (path: string, init: { body: BodyInit; headers?: Record<string, string> }) => {
  const draft = new Request(`http://localhost${path}`, { method: "POST", body: init.body, headers: init.headers });
  const bytes = new Uint8Array(await draft.arrayBuffer());
  const headers = new Headers(draft.headers);
  if (!headers.has("content-length")) headers.set("content-length", String(bytes.byteLength));
  if (!headers.has("x-forwarded-for")) headers.set("x-forwarded-for", nextIp());
  return new NextRequest(`http://localhost${path}`, { method: "POST", body: bytes, headers });
};
const formReq = (path: string, fields: Record<string, string>, files: Record<string, File> = {}, headers: Record<string, string> = {}) => {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) fd.append(k, v);
  for (const [k, f] of Object.entries(files)) fd.append(k, f);
  return send(path, { body: fd, headers });
};
const urlencodedReq = (path: string, fields: Record<string, string>, headers: Record<string, string> = {}) =>
  send(path, { body: new URLSearchParams(fields).toString(), headers: { "content-type": "application/x-www-form-urlencoded", ...headers } });
const jsonReq = (path: string, body: unknown, headers: Record<string, string> = {}) =>
  send(path, { body: typeof body === "string" ? body : JSON.stringify(body), headers: { "content-type": "application/json", ...headers } });
const pdf = (name = "cv.pdf") => new File([new Uint8Array(20)], name, { type: "application/pdf" });

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {}); // expected error logs (SMTP failure, CAPTCHA outage)
  sendMail.mockReset();
  sendMail.mockResolvedValue({ messageId: "<secret-id@smtp>" });
  vi.stubEnv("TURNSTILE_SECRET_KEY", "");
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("POST /api/contact", () => {
  const ok = { name: "Ann", email: "ann@example.com", consent: "on", message: "Hello" };

  it("sends the office notification and a localized confirmation", async () => {
    const res = await contact(await formReq("/api/contact", { ...ok, locale: "de" }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ success: true, message: "Message sent successfully" }); // no message IDs leaked
    expect(sendMail).toHaveBeenCalledTimes(2);
    const [office, visitor] = sendMail.mock.calls.map((c) => c[0]);
    expect(office.to).toBe("office@hbc-engineering.com");
    expect(office.replyTo).toEqual({ name: "Ann", address: "ann@example.com" });
    expect(office.subject).toMatch(/^New Contact Form:/);
    expect(visitor.to).toBe("ann@example.com");
    expect(visitor.subject).toBe("Wir haben Ihre Nachricht erhalten - HBC Group");
    expect(visitor.replyTo).toBe("office@hbc-engineering.com"); // the sending address has no inbox
  });

  it.each([
    ["missing consent", { ...ok, consent: "" }, /agree/],
    ["bad email", { ...ok, email: "nope" }, /valid email/],
    ["missing name", { ...ok, name: "" }, /name and email/],
  ])("400 on %s", async (_n, fields, msg) => {
    const res = await contact(await formReq("/api/contact", fields));
    expect(res.status).toBe(400);
    expect((await res.json()).error).toMatch(msg);
    expect(sendMail).not.toHaveBeenCalled();
  });

  it("400 on a filled honeypot", async () => {
    const res = await contact(await formReq("/api/contact", { ...ok, website: "http://spam" }));
    expect(res.status).toBe(400);
    expect(sendMail).not.toHaveBeenCalled();
  });

  it("413 on an oversized body", async () => {
    const res = await contact(await formReq("/api/contact", ok, {}, { "content-length": "999999" }));
    expect(res.status).toBe(413);
  });

  it("429 after 5 requests from one IP", async () => {
    const ip = "198.51.100.77";
    const statuses: number[] = [];
    for (let i = 0; i < 6; i++) {
      const r = await contact(await formReq("/api/contact", { ...ok, email: `u${i}@example.com` }, {}, { "x-forwarded-for": ip }));
      statuses.push(r.status);
    }
    expect(statuses).toEqual([200, 200, 200, 200, 200, 429]);
  });

  it("429 when one inbox is targeted more than 3 times", async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 4; i++) statuses.push((await contact(await formReq("/api/contact", { ...ok, email: "victim@example.com" }))).status);
    expect(statuses).toEqual([200, 200, 200, 429]);
  });

  it("500 with a generic message when SMTP fails (no internals leaked)", async () => {
    sendMail.mockRejectedValue(new Error("connect ECONNREFUSED 10.0.0.5:587 user=secret"));
    const res = await contact(await formReq("/api/contact", ok));
    expect(res.status).toBe(500);
    const body = await res.json();
    expect(JSON.stringify(body)).not.toMatch(/ECONNREFUSED|secret|10\.0\.0\.5/);
  });
});

describe("POST /api/contact – homepage quote form", () => {
  let n = 0;
  const quote = {
    name: "Ann", company: "Acme Plant", email: "ann@example.com", phone: "+1 469 555 0100",
    requestType: "Proposal / RFQ", sites: "2–5", service: "Industrial Maintenance", message: "Line 3 overhaul",
  };

  it("accepts the JSON the form sends (no consent field, no CAPTCHA widget)", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "set-in-production");
    const res = await contact(await jsonReq("/api/contact", { ...quote, email: `q${++n}@example.com` }));
    expect(res.status).toBe(200);
    expect(sendMail).toHaveBeenCalledTimes(1); // office only: no confirmation to an unverified address
    const [office] = sendMail.mock.calls.map((c) => c[0]);
    expect(office.subject).toBe("New Quote Request: Proposal / RFQ - Acme Plant");
    expect(office.text).toContain("Number of sites: 2–5");
    expect(office.replyTo).toEqual({ name: "Ann", address: `q${n}@example.com` });
    expect(office.to).not.toBe(`q${n}@example.com`);
  });

  it("a contact-form payload with requestType added cannot get a confirmation mailed out", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "set-in-production");
    const victim = `victim${++n}@example.com`;
    const res = await contact(await jsonReq("/api/contact", { ...quote, email: victim, consent: true }));
    expect(res.status).toBe(200);
    expect(sendMail.mock.calls.map((c) => c[0].to)).not.toContain(victim);
  });

  it.each([
    ["missing company", { company: "" }, /Company is required/],
    ["missing phone", { phone: "" }, /Phone is required/],
    ["an unknown request type", { requestType: "Free money" }, /request type/],
    ["an unknown service", { service: "<script>" }, /service/],
  ])("400 on %s", async (_n, patch, msg) => {
    const res = await contact(await jsonReq("/api/contact", { ...quote, email: `q${++n}@example.com`, ...patch }));
    expect(res.status).toBe(400);
    expect((await res.json()).error).toMatch(msg);
    expect(sendMail).not.toHaveBeenCalled();
  });

  it("without JavaScript: a plain form post sends the mail and redirects back to #quote", async () => {
    const res = await contact(await urlencodedReq("/api/contact", { ...quote, email: `q${++n}@example.com` }, { accept: "text/html", referer: "http://localhost/de" }));
    expect(res.status).toBe(303);
    expect(res.headers.get("location")).toBe("http://localhost/de#quote");
    expect(sendMail).toHaveBeenCalledTimes(1);
  });

  it("without JavaScript: an invalid post also returns to the form, and a foreign referer is ignored", async () => {
    const res = await contact(await urlencodedReq("/api/contact", { ...quote, email: "x" }, { accept: "text/html", referer: "https://evil.example/" }));
    expect(res.status).toBe(303);
    expect(res.headers.get("location")).toBe("http://localhost/#quote");
    expect(sendMail).not.toHaveBeenCalled();
  });

  it("strips control characters so nothing reaches the mail headers", async () => {
    await contact(await jsonReq("/api/contact", { ...quote, email: `q${++n}@example.com`, company: "Acme\r\nBcc: x@evil.example" }));
    expect(sendMail.mock.calls[0][0].subject).not.toMatch(/[\r\n]/);
  });
});

describe("request checks on every form endpoint", () => {
  let n = 0;
  const ok = { name: "Ann", email: "ann@example.com", consent: "on" };

  it("403 on a cross-site post", async () => {
    const res = await contact(await formReq("/api/contact", ok, {}, { origin: "https://evil.example" }));
    expect(res.status).toBe(403);
    expect(sendMail).not.toHaveBeenCalled();
  });

  it("allows a same-site post", async () => {
    expect((await contact(await formReq("/api/contact", { ...ok, email: `s${++n}@example.com` }, {}, { origin: "http://localhost" }))).status).toBe(200);
  });

  it("415 on text/plain (the cross-site 'simple request' trick)", async () => {
    const res = await contact(await send("/api/contact", { body: JSON.stringify(ok), headers: { "content-type": "text/plain" } }));
    expect(res.status).toBe(415);
  });

  it("411 when Content-Length is missing (size can't be checked)", async () => {
    const res = await contact(new NextRequest("http://localhost/api/contact", { method: "POST", body: "{}", headers: { "content-type": "application/json" } }));
    expect(res.status).toBe(411);
  });

  it("413 before reading a huge body", async () => {
    const res = await corporate(await jsonReq("/api/corporate", {}, { "content-length": String(60 * 1024 * 1024) }));
    expect(res.status).toBe(413);
  });

  it("rate limits on the address the proxy saw, not a forged X-Forwarded-For", async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 6; i++) {
      // the attacker rotates the left-most entry; nginx appends the real peer on the right
      const r = await contact(await formReq("/api/contact", { ...ok, email: `r${i}@example.com` }, {}, { "x-forwarded-for": `10.0.0.${i}, 198.51.100.200` }));
      statuses.push(r.status);
    }
    expect(statuses.at(-1)).toBe(429);
  });
});

describe("POST /api/newsletter", () => {
  it("subscribes and confirms in the visitor's language", async () => {
    const res = await newsletter(await formReq("/api/newsletter", { email: "sub@example.com", locale: "fr" }));
    expect(res.status).toBe(200);
    expect(sendMail.mock.calls[1][0].subject).toBe("Bienvenue dans la newsletter de HBC Group");
  });
  it("falls back to English for an unsupported language", async () => {
    await newsletter(await formReq("/api/newsletter", { email: "s2@example.com", locale: "xx" }));
    expect(sendMail.mock.calls[1][0].subject).toBe("Welcome to HBC Group Newsletter");
  });
  it("400 on invalid email and on honeypot", async () => {
    expect((await newsletter(await formReq("/api/newsletter", { email: "nope" }))).status).toBe(400);
    expect((await newsletter(await formReq("/api/newsletter", { email: "a@b.co", website: "x" }))).status).toBe(400);
  });
});

describe("POST /api/corporate", () => {
  const ok = { name: "Ann", email: "co@example.com", consent: true, date: "2026-12-01", time: "10:00" };
  it("accepts JSON and confirms in the visitor's language", async () => {
    const res = await corporate(await jsonReq("/api/corporate", { ...ok, locale: "it" }));
    expect(res.status).toBe(200);
    expect(sendMail.mock.calls[1][0].subject).toBe("Richiesta di incontro ricevuta - HBC Group");
  });
  it("400 on malformed JSON and on missing consent", async () => {
    expect((await corporate(await jsonReq("/api/corporate", "{oops"))).status).toBe(400);
    expect((await corporate(await jsonReq("/api/corporate", { ...ok, consent: false }))).status).toBe(400);
  });
});

describe("POST /api/apply", () => {
  const ok = { name: "Bob", email: "bob@example.com", phone: "123456", slug: "industrial-mechanic", position: "Industrial Mechanic – Heavy-Duty Machinery", signature: "Bob" };

  it("sends HR the English title with attachments and the applicant a localized confirmation", async () => {
    const res = await apply(await formReq("/api/apply", { ...ok, locale: "nl" }, { cv: pdf(), files: pdf("extra.pdf") }));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.applicationId).toMatch(/^industrial-mechanic-\d+$/);
    const [hr, applicant] = sendMail.mock.calls.map((c) => c[0]);
    expect(hr.subject).toContain("Industrial Mechanic");
    expect(hr.attachments.map((a: { filename: string }) => a.filename)).toEqual(["cv.pdf", "extra.pdf"]);
    expect(applicant.subject).toBe("Sollicitatie ontvangen - Industriële monteur – Zware machines bij HBC Group");
    expect(applicant.attachments).toBeUndefined();
    expect(applicant.replyTo).toBe("careers@hbc-engineering.com");
    expect(hr.html).toContain(body.applicationId);
    expect(applicant.html).toContain(body.applicationId); // same ID in both emails
  });

  it("neutralises path tricks in attachment file names", async () => {
    await apply(await formReq("/api/apply", ok, { cv: pdf("../../etc/pass wd?.pdf") }));
    const name: string = sendMail.mock.calls[0][0].attachments[0].filename;
    expect(name).not.toMatch(/[\\/?]/);
  });

  it.each([
    ["no CV", {}, /CV is required/],
    ["a disallowed CV type", { cv: pdf("cv.exe") }, /not allowed/],
  ])("400 on %s", async (_n, files, msg) => {
    const res = await apply(await formReq("/api/apply", ok, files as Record<string, File>));
    expect(res.status).toBe(400);
    expect((await res.json()).error).toMatch(msg);
    expect(sendMail).not.toHaveBeenCalled();
  });

  it("400 on missing required fields", async () => {
    expect((await apply(await formReq("/api/apply", { ...ok, phone: "" }, { cv: pdf() }))).status).toBe(400);
  });
});

describe("Cloudflare Turnstile", () => {
  const ok = { name: "Ann", email: "ts@example.com", consent: "on" };
  const mockSiteverify = (impl: () => Promise<Response>) => vi.stubGlobal("fetch", vi.fn(impl));

  it("is skipped while no secret is configured", async () => {
    expect((await contact(await formReq("/api/contact", ok))).status).toBe(200);
  });
  it("rejects a missing token once a secret is set", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "secret");
    mockSiteverify(async () => Response.json({ success: true }));
    const res = await contact(await formReq("/api/contact", ok));
    expect(res.status).toBe(400);
    expect((await res.json()).error).toMatch(/CAPTCHA/);
  });
  it("accepts a valid token and rejects an invalid one", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "secret");
    mockSiteverify(async () => Response.json({ success: true }));
    expect((await contact(await formReq("/api/contact", { ...ok, "cf-turnstile-response": "tok" }))).status).toBe(200);
    mockSiteverify(async () => Response.json({ success: false }));
    expect((await contact(await formReq("/api/contact", { ...ok, email: "ts2@example.com", "cf-turnstile-response": "bad" }))).status).toBe(400);
  });
  it("fails closed when Cloudflare is unreachable", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "secret");
    mockSiteverify(async () => {
      throw new Error("network down");
    });
    expect((await contact(await formReq("/api/contact", { ...ok, email: "ts3@example.com", "cf-turnstile-response": "tok" }))).status).toBe(400);
  });
});
