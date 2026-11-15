// i18n/routing.ts
// Pure routing config: safe to import from browser, server and tests.
// Navigation helpers (Link, useRouter, ...) live in ./navigation.ts

export const locales = ['en', 'de', 'fr', 'it', 'da', 'no', 'nl'] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'en';
export const localePrefix = 'as-needed' as const;

// (optional) if you use localized pathnames:
// export const pathnames = {
//   '/': '/',
//   '/about': '/about'
// } satisfies Pathnames<typeof locales>;

// Bundle config in a typed object so defaultLocale is NOT widened to string
export const routing = {
  locales,
  defaultLocale,
  localePrefix,
  // pathnames
  // localeDetection: true,         // optional
  // alternateLinks: true           // optional
} as const;
