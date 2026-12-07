import type { MetadataRoute } from "next";
import { jobs } from "@/app/(legacy)/[locale]/careers/jobsData";
import { routing } from "@/i18n/routing";
import { ENGLISH_ONLY_PATHS, PUBLIC_PATHS, SITE_URL, absoluteUrl } from "@/lib/seo";

/**
 * English-only 2026 pages: one entry each. Translated pages: one entry per language,
 * each listing all language alternates (hreflang).
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const english = ENGLISH_ONLY_PATHS.map((path) => ({
    url: SITE_URL + path,
    changeFrequency: path === "/" ? ("weekly" as const) : ("yearly" as const),
    priority: path === "/" ? 1 : 0.3,
  }));
  const paths = [...PUBLIC_PATHS, ...jobs.map((j) => `/careers/${j.slug}`)];
  return [...english, ...paths.flatMap((path) => {
    const languages = Object.fromEntries(routing.locales.map((l) => [l, absoluteUrl(l, path)]));
    return routing.locales.map((locale) => ({
      url: absoluteUrl(locale, path),
      changeFrequency: path === "/" ? ("weekly" as const) : ("monthly" as const),
      priority: path === "/" ? 1 : path.startsWith("/careers/") ? 0.5 : 0.7,
      alternates: { languages },
    }));
  })];
}
