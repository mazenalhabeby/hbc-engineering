import type { MetadataRoute } from "next";
import { jobs } from "@/app/(legacy)/[locale]/careers/jobsData";
import { routing } from "@/i18n/routing";
import { PUBLIC_PATHS, absoluteUrl } from "@/lib/seo";

/** One entry per page and language, each listing all language alternates (hreflang). */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [...PUBLIC_PATHS, ...jobs.map((j) => `/careers/${j.slug}`)];
  return paths.flatMap((path) => {
    const languages = Object.fromEntries(routing.locales.map((l) => [l, absoluteUrl(l, path)]));
    return routing.locales.map((locale) => ({
      url: absoluteUrl(locale, path),
      changeFrequency: path === "/" ? ("weekly" as const) : ("monthly" as const),
      priority: path === "/" ? 1 : path.startsWith("/careers/") ? 0.5 : 0.7,
      alternates: { languages },
    }));
  });
}
