# HBC Engineering

Multi-language corporate website for HBC Engineering: industrial maintenance, fire protection, smart building systems and IT solutions. Seven languages, a careers portal with job applications, contact / meeting / newsletter forms, and a 3D logo.

## Quick start

```bash
git clone <REPO_URL> && cd hbc
npm install
cp .env.local.example .env.local   # fill in SMTP credentials (see "Configuration")
npm run dev                        # http://localhost:3000
```

> **GitHub access:** the repository lives in the `hbc-group` GitHub organization. Ask your team lead for access.

Requires **Node.js 22** (Node 20 is end-of-life; Next.js 16 needs ≥ 20.9).

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Dev server (Turbopack) |
| `npm run build` / `npm start` | Production build / serve it |
| `npm run lint` | ESLint |
| `npm run typecheck` | `next typegen` + `tsc --noEmit` (works from a fresh checkout) |
| `npm test` | Unit + route tests (Vitest) |
| `npm run test:smoke` | Smoke test against a running server (`BASE_URL=…`, optional `SINK_DIR=…`) |
| `npm run check` | lint + typecheck + tests (run before pushing) |

## Architecture

```
Browser ── React 19, Framer Motion, Three.js, Tailwind 4
   │
   ▼
Next.js 16 (App Router)
   ├─ proxy.ts ........... next-intl locale detection / prefixing
   ├─ app/(legacy)/[locale]/* ..... pages, pre-rendered per language (SSG)
   ├─ app/api/* .......... form endpoints (contact, newsletter, corporate, apply)
   ├─ app/sitemap.ts, robots.ts, og.png/ ... SEO
   └─ lib/schemas, lib/server ... shared validation, mail, security
   │
   ▼  SMTP (nodemailer)
Amazon SES (mail.hbc-engineering.com) → office inbox + a confirmation email to the visitor (in their language)
```

There is no database: every form submission becomes an email. See [documentation/architecture.md](documentation/architecture.md).

## Tech stack

| | |
|---|---|
| Framework | Next.js **16.4** (App Router, Turbopack, `output: standalone`) |
| UI | React **19.3**, Tailwind CSS **4.3**, shadcn/ui (Radix), Framer Motion **14** |
| 3D | three **0.187** + @react-three/fiber **9.8** |
| Forms & validation | react-hook-form **7.9**, Zod **4.6** (schemas shared by browser and server) |
| i18n | next-intl **4.15**, 7 languages |
| Email | Nodemailer **10** (Amazon SES SMTP, eu-central-1) |
| Spam protection | honeypot + rate limiting + optional Cloudflare Turnstile |
| Tests | Vitest **3**, smoke script, SMTP sink |
| CI/CD | GitHub Actions → SSH deploy of a Docker image |

## Languages

`en` (default, no URL prefix), `de`, `fr`, `it`, `da`, `no`, `nl` → `/contact`, `/de/contact`, `/fr/contact`, …

Translations live in `messages/<locale>.json` (identical key sets, enforced by tests). The `email` namespace holds the visitor-facing email copy; emails to the HBC team are English.

## Project structure

```
app/
├─ [locale]/            pages (home, company, industrial, fire-protection, intelligent-building,
│                       it-solutions, contact, corporate, careers/…, legal, privacy-policy)
├─ api/                 contact · newsletter · corporate · apply
├─ og.png/route.tsx     social preview image
├─ sitemap.ts · robots.ts
components/             UI components (ui/ = shadcn primitives, navbar/, pinned-showcase/, Turnstile.tsx …)
lib/
├─ schemas/             Zod schemas per form (shared client + server)
├─ server/              mail transport, email templates (email/), security (rate limit, escaping), Turnstile
├─ sanitize.ts          pure helpers: esc, clean, isEmail, safeUrl
└─ seo.ts               canonical URLs, hreflang, localized metadata helpers
i18n/                   routing.ts (pure config) · navigation.ts (Link, useRouter …) · request.ts
messages/               translations (7 files)
tests/                  Vitest suites
scripts/                smoke.mjs · smtp-sink.mjs · optimize-images.mjs
.github/workflows/      ci.yml (checks) · deploy.yml (deploy, gated on CI)
```

## Configuration

Copy `.env.local.example` to `.env.local`. Never commit real credentials.

| Variable | Purpose |
|---|---|
| `SMTP_HOST` `SMTP_PORT` `SMTP_SECURE` `SMTP_USER` `SMTP_PASSWORD` | SMTP account used to send all email |
| `SMTP_FROM`, `SMTP_FROM_CONTACT` | "From" for careers / other emails |
| `CONTACT_RECIPIENT_EMAIL` `CORPORATE_RECIPIENT_EMAIL` `NEWSLETTER_RECIPIENT_EMAIL` `APPLICATION_RECIPIENT_EMAIL` | Where submissions go (default `office@` / `careers@hbc-engineering.com`) |
| `OFFICE_EMAIL` `CAREERS_EMAIL` | Addresses shown in confirmation emails |
| `NEXT_PUBLIC_SITE_URL` | Canonical site URL (**inlined at build time**) |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | Optional CAPTCHA; forms work without them |

To test emails locally without sending anything real:

```bash
node scripts/smtp-sink.mjs /tmp/mails &          # fake SMTP server, writes .eml files
SMTP_HOST=127.0.0.1 SMTP_PORT=2525 SMTP_SECURE=false SMTP_USER=u SMTP_PASSWORD=p npm run dev
```

## Quality gates & deployment

Every pull request runs `.github/workflows/ci.yml`: lint, typecheck, tests, `npm audit` (production, high+), build, a smoke test against the built server with a local SMTP sink, and a Docker build-and-run job. The manual **Deploy** workflow runs the same checks first and **deploys only if they pass** (`deploy.yml` → SSH → `scripts/deploy.sh` on the server, with health check and automatic rollback). Details: [documentation/deployment.md](documentation/deployment.md).

## Documentation

| | |
|---|---|
| [architecture.md](documentation/architecture.md) | Rendering, i18n, form pipeline, SEO |
| [api-reference.md](documentation/api-reference.md) | The four form endpoints |
| [security.md](documentation/security.md) | Controls in place and known limits |
| [careers.md](documentation/careers.md) | Job listings and the application flow |
| [deployment.md](documentation/deployment.md) | CI/CD, Docker, environment |
| [setup-guide.md](documentation/setup-guide.md) | Local environment |
| [design-system.md](documentation/design-system.md) | Colors, fonts, components |
| [troubleshooting.md](documentation/troubleshooting.md) | Common problems |
| [changelog.md](documentation/changelog.md) | History |
| [CONTRIBUTING.md](.github/CONTRIBUTING.md) | Conventions and workflow |

## License

Proprietary. All rights reserved.
