import { describe, expect, it } from "vitest";
import { ENGLISH_ONLY_PATHS, PUBLIC_PATHS, SITE_URL, absoluteUrl, alternates, localePath, toLocale } from "@/lib/seo";
import { locales } from "@/i18n/routing";
import sitemap from "@/app/sitemap";
import robots from "@/app/robots";
import { jobs } from "@/app/(legacy)/[locale]/careers/jobsData";

describe("localePath (default locale has no prefix)", () => {
  it("builds paths", () => {
    expect(localePath("en", "/")).toBe("/");
    expect(localePath("en", "/contact")).toBe("/contact");
    expect(localePath("de", "/")).toBe("/de");
    expect(localePath("de", "/contact")).toBe("/de/contact");
  });
  it("builds absolute URLs", () => {
    expect(absoluteUrl("fr", "/careers")).toBe(`${SITE_URL}/fr/careers`);
    expect(absoluteUrl("en", "/careers")).toBe(`${SITE_URL}/careers`);
  });
});

describe("alternates", () => {
  it("has a canonical, every locale and x-default", () => {
    const a = alternates("de", "/contact");
    expect(a.canonical).toBe(`${SITE_URL}/de/contact`);
    const langs = a.languages as Record<string, string>;
    expect(Object.keys(langs).sort()).toEqual([...locales, "x-default"].sort());
    expect(langs["x-default"]).toBe(`${SITE_URL}/contact`);
  });
});

describe("toLocale", () => {
  it("falls back to the default for unknown values", () => {
    expect(toLocale("de")).toBe("de");
    expect(toLocale("zz")).toBe("en");
    expect(toLocale("")).toBe("en");
  });
});

describe("sitemap", () => {
  const entries = sitemap();
  const english = new Set<string>(ENGLISH_ONLY_PATHS.map((p) => SITE_URL + p));
  it("lists the English-only pages once, and every other page and job in every locale", () => {
    expect(entries).toHaveLength(ENGLISH_ONLY_PATHS.length + (PUBLIC_PATHS.length + jobs.length) * locales.length);
    expect(entries.filter((e) => english.has(e.url))).toHaveLength(ENGLISH_ONLY_PATHS.length);
  });
  it("gives every translated entry the full set of language alternates", () => {
    for (const e of entries.filter((e) => !english.has(e.url)))
      expect(Object.keys(e.alternates?.languages ?? {})).toHaveLength(locales.length);
  });
  it("has unique URLs and never lists the apply or thank-you pages", () => {
    const urls = entries.map((e) => e.url);
    expect(new Set(urls).size).toBe(urls.length);
    expect(urls.some((u) => /\/apply$|thank-you/.test(u))).toBe(false);
  });
});

describe("robots", () => {
  it("blocks the API and the application flow and points to the sitemap", () => {
    const r = robots();
    const rule = Array.isArray(r.rules) ? r.rules[0] : r.rules;
    expect(rule.disallow).toEqual(expect.arrayContaining(["/api/", "/careers/*/apply"]));
    expect(r.sitemap).toBe(`${SITE_URL}/sitemap.xml`);
  });
});
