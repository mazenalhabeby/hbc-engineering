#!/usr/bin/env node
/**
 * Smoke test against a running server (production build recommended).
 *   BASE_URL=http://localhost:3000 node scripts/smoke.mjs
 * Set SINK_DIR=<dir> (with the app pointed at scripts/smtp-sink.mjs) to also send real
 * submissions through all four forms and verify the emails that arrive.
 */
import fs from "node:fs";
import path from "node:path";

const BASE = (process.env.BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");
const SINK = process.env.SINK_DIR;
const LOCALES = ["", "/de", "/fr", "/it", "/da", "/no", "/nl"];
// "", "/privacy" and "/terms" are the 2026 site: English on every locale prefix, canonical = English URL.
const EN_ONLY = new Set(["", "/privacy", "/terms"]);
const PAGES = ["", "/privacy", "/terms", "/company", "/industrial", "/fire-protection", "/intelligent-building", "/it-solutions", "/contact", "/corporate", "/careers", "/careers/industrial-electrician", "/careers/industrial-electrician/apply", "/legal", "/privacy-policy"];

let failures = 0;
let checks = 0;
const ok = (cond, label, detail = "") => {
  checks++;
  if (!cond) {
    failures++;
    console.log(`  ✗ ${label}${detail ? ` — ${detail}` : ""}`);
  }
};
const get = async (p, init) => fetch(BASE + p, { redirect: "manual", ...init });
let ip = 0;
const post = (p, body, headers = {}) => fetch(BASE + p, { method: "POST", body, headers: { "x-forwarded-for": `198.18.${Math.floor(++ip / 250)}.${ip % 250}`, ...headers } });
const form = (fields, files = {}) => {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) fd.append(k, v);
  for (const [k, v] of Object.entries(files)) fd.append(k, v);
  return fd;
};

console.log(`Smoke test against ${BASE}`);

// Wait for the server (CI starts it in the background)
for (let i = 0; ; i++) {
  try {
    if ((await fetch(BASE + "/", { redirect: "manual" })).status < 500) break;
  } catch {}
  if (i >= 60) {
    console.error(`✗ server at ${BASE} did not become ready within 60s`);
    process.exit(1);
  }
  await new Promise((r) => setTimeout(r, 1000));
}

// 1. Every page in every language renders with proper SEO tags
console.log("• pages");
for (const l of LOCALES) {
  for (const p of PAGES) {
    const url = l + p || "/";
    const res = await get(url);
    ok(res.status === 200, `${url} → 200`, `got ${res.status}`);
    if (res.status !== 200) continue;
    const html = await res.text();
    const lang = EN_ONLY.has(p) ? "en" : l.slice(1) || "en";
    ok(html.includes(`<html lang="${lang}"`), `${url} has lang="${lang}"`);
    ok(/<title>[^<]{3,}<\/title>/.test(html), `${url} has a title`);
    if (!p.endsWith("/apply")) {
      ok(html.includes('rel="canonical"'), `${url} has a canonical link`);
      if (EN_ONLY.has(p)) ok(new RegExp(`rel="canonical" href="https?://[^/"]+${p || "/?"}"`).test(html), `${url} canonical → English page`);
      else ok(html.includes('hrefLang="x-default"'), `${url} has hreflang alternates`);
      ok(html.includes('property="og:image"'), `${url} has og:image`);
    } else ok(/<meta name="robots" content="noindex/.test(html), `${url} is noindex`);
  }
}
ok((await get("/careers/does-not-exist")).status === 404, "unknown job → 404");
ok((await get("/xx/contact")).status === 404, "unknown locale → 404");

// 2. Metadata endpoints and headers
console.log("• seo endpoints & headers");
const sm = await (await get("/sitemap.xml")).text();
ok((sm.match(/<loc>/g) ?? []).length >= 90, "sitemap lists the pages");
ok((await (await get("/robots.txt")).text()).includes("Sitemap:"), "robots.txt points to the sitemap");
const og = await get("/og.png");
ok(og.status === 200 && og.headers.get("content-type") === "image/png", "/og.png is a PNG");
const h = (await get("/")).headers;
ok((h.get("content-security-policy") ?? "").includes("frame-ancestors"), "header content-security-policy");
for (const k of ["x-content-type-options", "x-frame-options", "referrer-policy", "strict-transport-security", "permissions-policy"]) ok(h.get(k), `header ${k}`);
ok((await get("/_next/image?url=%2Fimages%2Fteam.jpeg&w=640&q=75")).status === 200, "image optimizer works");

// 3. Forms reject bad input (nothing is sent)
console.log("• form validation");
const status = async (p, body, headers) => (await post(p, body, headers)).status;
ok((await status("/api/contact", form({ name: "A", email: "a@b.co" }))) === 400, "contact without consent → 400");
ok((await status("/api/contact", form({ name: "A", email: "bad", consent: "on" }))) === 400, "contact with bad email → 400");
ok((await status("/api/contact", form({ name: "A", email: "a@b.co", consent: "on", website: "spam" }))) === 400, "honeypot → 400");
ok((await status("/api/newsletter", form({ email: "nope" }))) === 400, "newsletter bad email → 400");
ok((await status("/api/corporate", "{oops", { "content-type": "application/json" })) === 400, "corporate bad JSON → 400");
ok((await status("/api/apply", form({ name: "A", email: "a@b.co", phone: "1" }))) === 400, "apply without CV → 400");
ok((await status("/api/apply", form({ name: "A", email: "a@b.co", phone: "1" }, { cv: new File(["x"], "cv.exe") }))) === 400, "apply with .exe → 400");

// 4. Real submissions, verified through the SMTP sink (optional)
if (SINK) {
  console.log("• submissions via SMTP sink");
  // Remember what is already there (with mtimes: the sink numbers its files from 1 again after a
  // restart and overwrites old ones), so only mails from this run are checked.
  const stamp = (f) => `${f}@${fs.statSync(path.join(SINK, f)).mtimeMs}`;
  const before = new Set(fs.existsSync(SINK) ? fs.readdirSync(SINK).map(stamp) : []);
  const pdf = () => new File([new Uint8Array(32)], "cv.pdf", { type: "application/pdf" });
  const sends = [
    post("/api/contact", form({ name: "Max Mustermann", email: "smoke-contact@example.com", consent: "on", message: "hi", locale: "de" })),
    post("/api/newsletter", form({ email: "smoke-news@example.com", locale: "fr" })),
    post("/api/corporate", JSON.stringify({ name: "Anna", email: "smoke-corp@example.com", consent: true, locale: "it" }), { "content-type": "application/json" }),
    post("/api/apply", form({ name: "Bob", email: "smoke-apply@example.com", phone: "123456", slug: "industrial-mechanic", position: "Industrial Mechanic", signature: "Bob", locale: "nl" }, { cv: pdf() })),
  ];
  for (const r of await Promise.all(sends)) ok(r.status === 200, "submission accepted", `got ${r.status}`);
  await new Promise((r) => setTimeout(r, 1500));
  const files = fs.readdirSync(SINK).filter((f) => f.endsWith(".eml") && !before.has(stamp(f)));
  ok(files.length === 8, "8 emails arrived (4 office + 4 confirmations)", `got ${files.length}`);
  const raw = files.map((f) => fs.readFileSync(path.join(SINK, f), "utf8"));
  const subjects = raw.map((r) => (r.match(/^Subject: (.*)$/m) ?? [])[1] ?? "");
  const decoded = raw.join("\n");
  for (const needle of ["New Contact Form", "New Newsletter Subscription", "New Meeting Request", "New Application"]) ok(subjects.some((s) => s.includes(needle)), `office email "${needle}" is English`);
  for (const [to, lang] of [["smoke-contact@example.com", "de"], ["smoke-news@example.com", "fr"], ["smoke-corp@example.com", "it"], ["smoke-apply@example.com", "nl"]]) {
    const m = raw.find((r) => new RegExp(`^To: .*${to}`, "m").test(r));
    ok(!!m, `confirmation sent to ${to}`);
    ok(m && !/Subject: (We received|Welcome to HBC|Meeting Request Received|Application Received)/.test(m), `confirmation to ${to} is not English (${lang})`);
  }
  ok(!/\{[a-zA-Z]+\}/.test(decoded.replace(/boundary=[^\s;]+/g, "")), "no unfilled placeholders in any email");
}

console.log(failures ? `\n✗ ${failures} of ${checks} checks failed` : `\n✓ all ${checks} checks passed`);
process.exit(failures ? 1 : 0);
