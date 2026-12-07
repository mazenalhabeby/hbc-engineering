# HBC Engineering: Project Documentation

Multi-language (7) corporate website for HBC Engineering: industrial maintenance, fire protection, smart buildings and IT solutions. Next.js 16 · React 19 · TypeScript · Tailwind 4. Overview, quick start and versions are in the [root README](../README.md).

## Read in this order

1. [setup-guide.md](./setup-guide.md): get it running locally (including a safe way to test email)
2. [architecture.md](./architecture.md): how requests, languages, forms, email and SEO fit together
3. [api-reference.md](./api-reference.md): the four form endpoints
4. [security.md](./security.md): controls in place and honest limits
   · [careers.md](./careers.md): job listings and the application flow
5. [deployment.md](./deployment.md): CI gate, Docker, environment
6. [troubleshooting.md](./troubleshooting.md): symptoms → fixes
7. [design-system.md](./design-system.md): colors, typography, components
8. [changelog.md](./changelog.md) · [../.github/CONTRIBUTING.md](../.github/CONTRIBUTING.md)

## Where do I change…?

| I want to… | Go to |
|---|---|
| Edit page text in any language | `messages/<locale>.json` (keep all 7 files in sync; `npm test` tells you what's missing) |
| Add a language | `i18n/routing.ts` (+ a new `messages/<locale>.json`, + OG locale in `lib/seo.ts`); tests enforce completeness |
| Change a page title/description (SEO) | `messages/*.json → meta.pages.<page>` |
| Add or change a job | `app/(legacy)/[locale]/careers/jobsData.ts` (English data, slug) **and** `messages/*.json → careers.jobs.<slug>` |
| Change what a form accepts | `lib/schemas/<form>.ts` (used by browser and server) |
| Change an email | `lib/server/email/<form>.ts` (structure) and `messages/*.json → email.*` (visitor-facing wording) |
| Change who receives submissions | Environment variables (`*_RECIPIENT_EMAIL`), see the README |
| Change the founding year in email footers | `FOUNDED_YEAR` in `lib/server/email/layout.ts` |
| Change company contact details | `config/site.ts` |
| Add a page | `app/(legacy)/[locale]/<name>/page.tsx` + entry in `PUBLIC_PATHS` (`lib/seo.ts`) + `meta.pages` text + nav entry in `lib/urls.ts` |
| Add an internal link | `Link` from `@/i18n/navigation`, never `next/link` |
| Tune rate limits / upload rules | `lib/server/security.ts`, `lib/schemas/apply.ts` |
| Enable the CAPTCHA | Set the Turnstile keys, see [deployment.md](./deployment.md) |

## Before you push

```bash
npm run check          # lint + typecheck + tests (what CI runs first)
```

CI additionally builds, smoke-tests the built server with a fake SMTP server, audits production dependencies and builds the Docker image. A deploy happens only if all of that passes.
