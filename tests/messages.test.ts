import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { createTranslator } from "next-intl";
import { locales } from "@/i18n/routing";

type Json = string | number | boolean | null | Json[] | { [k: string]: Json };
const load = (l: string) =>
  JSON.parse(fs.readFileSync(path.join(process.cwd(), "messages", `${l}.json`), "utf8")) as { [k: string]: Json };

function flatten(o: Json, prefix = "", out: Record<string, string> = {}) {
  if (o && typeof o === "object") {
    for (const [k, v] of Object.entries(o)) flatten(v as Json, prefix ? `${prefix}.${k}` : k, out);
  } else out[prefix] = String(o);
  return out;
}
/** ICU arguments ({name}) and rich-text tags (<b>…</b>) used by a message. */
const placeholders = (s: string) =>
  [...(s.match(/\{\s*\w+/g) ?? []).map((x) => x.replace(/[{\s]/g, "")), ...(s.match(/<\/?\w+>/g) ?? [])].sort();

// next-intl's generics get very deep with untyped JSON, so use a loose signature in tests
const createTranslatorLoose = createTranslator as unknown as (o: {
  locale: string;
  messages: unknown;
  namespace: string;
}) => (key: string, values?: Record<string, string>) => string;

const en = flatten(load("en"));
const others = locales.filter((l) => l !== "en");

describe("message files", () => {
  it("covers every routing locale", () => {
    for (const l of locales) expect(fs.existsSync(path.join(process.cwd(), "messages", `${l}.json`))).toBe(true);
  });

  it.each(others)("%s has exactly the same keys as English", (l) => {
    const keys = Object.keys(flatten(load(l)));
    expect(keys.filter((k) => !(k in en))).toEqual([]); // stale / typo keys
    expect(Object.keys(en).filter((k) => !keys.includes(k))).toEqual([]); // missing translations
  });

  it.each(locales)("%s has no empty values", (l) => {
    const empty = Object.entries(flatten(load(l))).filter(([, v]) => v.trim() === "");
    expect(empty.map(([k]) => k)).toEqual([]);
  });

  it.each(others)("%s keeps the same placeholders and tags as English", (l) => {
    const t = flatten(load(l));
    const mismatched = Object.keys(en).filter((k) => k in t && placeholders(en[k]).join() !== placeholders(t[k]).join());
    expect(mismatched).toEqual([]);
  });

  it.each(locales)("%s: every message formats without throwing", (l) => {
    const messages = load(l);
    const t = createTranslatorLoose({ locale: l, messages, namespace: "email" });
    const vals = { name: "N", email: "e@x.de", phone: "1", callSuffix: "", year: "1994", position: "P" };
    for (const k of Object.keys(flatten(messages.email))) expect(() => t(k, vals), `${l}:email.${k}`).not.toThrow();
  });

  it.each(locales)("%s: email strings are safe to embed in HTML (no < or &)", (l) => {
    const bad = Object.entries(flatten(load(l).email)).filter(([, v]) => /[<&]/.test(v));
    expect(bad.map(([k]) => k)).toEqual([]);
  });

  it.each(locales)("%s: has title + description for every page in meta.pages", (l) => {
    const pages = (load(l).meta as { pages: Record<string, { title: string; description: string }> }).pages;
    for (const key of ["company", "industrial", "fire", "smart", "it", "contact", "careers", "corporate", "legal", "privacy"]) {
      expect(pages[key]?.title, `${l}:${key}.title`).toBeTruthy();
      expect(pages[key]?.description?.length, `${l}:${key}.description`).toBeGreaterThan(40);
      // search engines truncate around 160 characters
      expect(pages[key].description.length, `${l}:${key}.description too long`).toBeLessThanOrEqual(200);
    }
  });

  it("every job has translated content in every locale", () => {
    for (const l of locales) {
      const jobs = (load(l).careers as { jobs: Record<string, Record<string, unknown>> }).jobs;
      for (const [slug, j] of Object.entries(jobs)) {
        for (const f of ["title", "summary", "responsibilities", "qualifications", "preferred", "benefits"]) {
          expect(j[f], `${l}:${slug}.${f}`).toBeTruthy();
        }
      }
    }
  });
});
