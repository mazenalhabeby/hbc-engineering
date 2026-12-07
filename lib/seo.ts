import type { Metadata } from "next";
import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { hasLocale } from "next-intl";
import { routing, type Locale } from "@/i18n/routing";

export const SITE_NAME = "HBC Engineering";

/** Canonical origin. Set NEXT_PUBLIC_SITE_URL at build time to override. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.NODE_ENV === "production" ? "https://hbc-engineering.com" : "http://localhost:3000")
).replace(/\/$/, "");

/** OpenGraph locale codes. */
export const OG_LOCALE: Record<Locale, string> = {
  en: "en_US",
  de: "de_DE",
  fr: "fr_FR",
  it: "it_IT",
  da: "da_DK",
  no: "nb_NO",
  nl: "nl_NL",
};

/** Pages that have a `meta.pages.<key>` entry in the messages. */
export type PageKey =
  | "company" | "industrial" | "fire" | "smart" | "it"
  | "contact" | "careers" | "corporate" | "legal" | "privacy";

/** Public, indexable paths (locale-less). */
export const PUBLIC_PATHS = [
  "/company", "/industrial", "/fire-protection", "/intelligent-building",
  "/it-solutions", "/contact", "/corporate", "/careers", "/legal", "/privacy-policy",
] as const;

/** The 2026 site (homepage, privacy, terms) is English on every locale prefix: one sitemap URL each. */
export const ENGLISH_ONLY_PATHS = ["/", "/privacy", "/terms"] as const;

/** URL path for a locale (default locale has no prefix: localePrefix "as-needed"). */
export function localePath(locale: Locale, path: string): string {
  const p = path === "/" ? "" : path;
  return locale === routing.defaultLocale ? p || "/" : `/${locale}${p}`;
}

export const absoluteUrl = (locale: Locale, path: string) => SITE_URL + localePath(locale, path);

/** Canonical + hreflang alternates for a page. */
export function alternates(locale: Locale, path: string): NonNullable<Metadata["alternates"]> {
  return {
    canonical: absoluteUrl(locale, path),
    languages: {
      ...Object.fromEntries(routing.locales.map((l) => [l, absoluteUrl(l, path)])),
      "x-default": absoluteUrl(routing.defaultLocale, path),
    },
  };
}

export const toLocale = (value: string): Locale =>
  hasLocale(routing.locales, value) ? value : routing.defaultLocale;

type Params = { params: Promise<{ locale: string }> };

export const OG_IMAGE = { url: `${SITE_URL}/og.png`, width: 1200, height: 630, alt: `${SITE_NAME} – industrial maintenance, fire protection, smart buildings and IT` };

export function social(locale: Locale, path: string, title: string, description: string): Metadata {
  return {
    alternates: alternates(locale, path),
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      url: absoluteUrl(locale, path),
      locale: OG_LOCALE[locale],
      alternateLocale: routing.locales.filter((l) => l !== locale).map((l) => OG_LOCALE[l]),
      title,
      description,
      images: [OG_IMAGE],
    },
    twitter: { card: "summary_large_image", title, description, images: [OG_IMAGE.url] },
  };
}

/** generateMetadata for a page: localized title/description, canonical, hreflang, OG/Twitter. */
export function routeMetadata(key: PageKey, path: string) {
  return async ({ params }: Params): Promise<Metadata> => {
    const locale = toLocale((await params).locale);
    const t = await getTranslations({ locale, namespace: "meta.pages" });
    const title = t(`${key}.title`);
    const description = t(`${key}.description`);
    return { title, description, ...social(locale, path, `${title} | ${SITE_NAME}`, description) };
  };
}

/** generateMetadata for the home page. */
export async function homeMetadata({ params }: Params): Promise<Metadata> {
  const locale = toLocale((await params).locale);
  const t = await getTranslations({ locale, namespace: "meta" });
  const description = t("site.description");
  return { description, ...social(locale, "/", SITE_NAME, description) };
}

/** Layout that renders its children unchanged (lets client pages have server-side metadata). */
export function PassThrough({ children }: { children: ReactNode }) {
  return children;
}
