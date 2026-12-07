# Architecture

## Overview

A statically pre-rendered marketing site on **Next.js 16 (App Router)** with four server endpoints that turn form submissions into emails. There is no database and no user accounts.

It has two parts, each with its own root layout (route groups):

| Route group | Pages | Look | Languages |
|---|---|---|---|
| `app/(home)/[locale]` | `/` (2026 homepage), `/privacy`, `/terms` | 2026 design: components in `components/home/` and `components/legal/`, inline styles + `tokens.ts`, self-hosted Inter / Barlow Condensed, no Tailwind | English on every locale prefix (`lang="en"`, canonical = English URL); only `/en` is prebuilt |
| `app/(legacy)/[locale]` | company, divisions, contact, careers, corporate, legal, privacy-policy | previous design (Tailwind, old navbar/footer) | all 7 languages |

Company contact data (phone, email, addresses) of the 2026 site lives in `lib/company.ts`.

```
                      ┌────────────────────────────────────────────┐
 Browser ───────────▶ │  proxy.ts  (next-intl: locale detection)   │
                      └───────────────┬────────────────────────────┘
                                      │
              ┌───────────────────────┼───────────────────────────┐
              ▼                       ▼                           ▼
   app/(legacy)/[locale]/*  (SSG)      app/api/*  (dynamic)     sitemap · robots · og.png
   pages per language         contact · newsletter     SEO endpoints (static)
                              corporate · apply
                                      │
                                      ▼
                         lib/server  (validate → limit → email)
                                      │ SMTP
                                      ▼
                          Amazon SES → office inbox + visitor
```

## Routing and rendering

* **`proxy.ts`** (was `middleware.ts` before Next 16) runs next-intl's middleware. `localePrefix: "as-needed"`: English has no prefix, every other language does (`/de/contact`).
* **Pre-rendering.** The 2026 pages under `app/(home)/[locale]` are prebuilt for English only; other prefixes render the same English page on first request and are cached. Every page under `app/(legacy)/[locale]` is generated at build time for all 7 languages (`generateStaticParams` in the layout). Server pages call `setRequestLocale(locale)`; without it next-intl falls back to per-request rendering. The apply form (`/careers/[slug]/apply`) is the one dynamic page. Job detail pages are pre-rendered via `generateStaticParams` over `jobsData.ts`.
* **Server vs client components.** Presentation-only pages and sections are server components (fire protection, intelligent building, job detail, About, Values, …). Pages that use scroll animation, forms or `dynamic(..., { ssr: false })` are client components. Client pages get their metadata from a sibling `layout.tsx` (see SEO).
* **Static assets** are cached immutably (`next.config.ts` headers); images go through `next/image` (AVIF/WebP, `sharp` in the Docker image).

## Internationalization

| Concern | Where |
|---|---|
| Locale list, default, prefix mode | `i18n/routing.ts` (pure config, safe anywhere) |
| `Link`, `useRouter`, `usePathname` | `i18n/navigation.ts` |
| Loading messages per request | `i18n/request.ts` |
| Translations | `messages/<locale>.json` |

**Always use `Link` from `@/i18n/navigation` for internal links**, not `next/link`; the latter drops the language prefix. (`app/not-found.tsx` is the exception: it lives outside the language routes.)

`tests/messages.test.ts` enforces identical keys, matching placeholders and tags, no empty values, and that every message formats, across all locales. The `meta.*` namespace feeds page titles/descriptions; the `email.*` namespace feeds visitor emails.

Job content (responsibilities, qualifications, …) is in `messages/<locale>.json → careers.jobs.<slug>`, with English fallback data in `app/(legacy)/[locale]/careers/jobsData.ts`. **Legal notice and privacy policy are English-only** pending a qualified legal translation.

## Form pipeline

```
Browser form ──▶ shared Zod schema (lib/schemas/*)  friendly errors before the round trip
      │  FormData / JSON  (+ locale, + Turnstile token)
      ▼
POST /api/<form>
  1. checkRequest()     same-origin check (403), Content-Length required and capped
                        (411/413; 100 KB, 26 MB for applications), content type (415)
  2. parse body         FormData or JSON (contact accepts both: legacy form / quote form)
  3. honeypot           hidden `website` field → 400
  4. verifyTurnstile()  skipped until TURNSTILE_SECRET_KEY is set; then fails closed
  5. schema.safeParse   trims, strips control chars, caps lengths, validates email, normalises locale
  6. guard()            rate limit: 5/hour per IP, 3/hour per recipient address
  7. build emails       lib/server/email/*   (office email: English; confirmation: visitor's language)
  8. send via SMTP      lib/server/mail.ts   (one shared transport)
  └▶ { success: true, … }   or  { error }   (500s never leak internals)
```

`lib/schemas/` is imported by both the browser (contact, newsletter and corporate forms validate with it before submitting) and the API routes, so validation cannot drift. The careers apply form keeps its larger multi-step schema in `app/(legacy)/[locale]/careers/[slug]/apply/schema.ts`; its messages are translation keys, translated by a resolver wrapper in the page.

## Email

* `lib/server/email/layout.ts`: shared HTML shell, palettes, helpers (`field`, `section`, `esc`, …) and `FOUNDED_YEAR` (feeds the "Engineering Excellence Since …" tagline).
* One template file per form returns `{ office|hr, confirmation }` as `{ subject, html, text }`.
* **Escaping:** every user value is HTML-escaped in the HTML part; plain text keeps the raw value. Header injection is prevented by `clean()` (no CR/LF in single-line fields).
* **Languages:** the visitor's locale travels with the submission. `lib/server/i18n.ts` builds a translator with `createTranslator` (no request context needed). Unknown or missing locales fall back to English. Messages in the `email` namespace must stay HTML-safe (no `<` or `&`); a test enforces this.
* Application IDs (`<slug>-<timestamp>`) are generated once and appear in both the HR email and the applicant's confirmation, and on the thank-you page.

## SEO

`lib/seo.ts` is the single source of truth: `SITE_URL`, `alternates()` (canonical + hreflang for all locales + `x-default`), `routeMetadata()` / `homeMetadata()`, OpenGraph locale mapping. Every page exports `generateMetadata` (server pages) or has a `layout.tsx` doing so (client pages). Also: `app/sitemap.ts` (pages × locales, with language alternates), `app/robots.ts`, `app/og.png/route.tsx` (static 1200×630 preview card), Organization JSON-LD in the root layout, `noindex` on the apply and thank-you pages.

## Layout and key components

Root layout (`app/(legacy)/[locale]/layout.tsx`): fonts (`next/font`), `HBCGrandLoaderFull` (preloader), `LenisProvider` (smooth scroll), `Navbar`, page, `Footer` (with the newsletter form). The home page composes `Hero` (3D logo via React Three Fiber, client-only), `CoreServices`, `About`, `ValuesSection`, `SolutionsByAudience`. `components/pinned-showcase/` is the shared scroll-pinned showcase used by the industrial and IT pages.

## External services

| Service | Use |
|---|---|
| Amazon SES SMTP (eu-central-1, sender domain `mail.hbc-engineering.com`) | All outgoing email. The office inboxes themselves stay at MXroute |
| Cloudflare Turnstile | Optional CAPTCHA (script loads lazily; the footer newsletter loads it only after the visitor focuses the form) |
| `shop.hbc-engineering.com` | External shop (link in the navbar) |
| LinkedIn | Company profile link / structured data |

No third-party fonts or analytics are loaded at runtime; the apply form no longer calls any IP-geolocation service.
