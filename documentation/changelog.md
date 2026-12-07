# Changelog

Implementation history ordered newest to oldest.

---

## 2026-12 - 2026 homepage integrated

**New site (by Patrick Fletzberger)**
- 2026 homepage, `/privacy` and `/terms` (`app/(home)`, `components/home`, `components/legal`): intro animation, cookie consent, quote form, JobPosting/Organization JSON-LD
- Existing pages moved to the `app/(legacy)` route group; URLs unchanged

**Integration onto the Next 16 stack**
- Quote form runs on the hardened `/api/contact` (JSON and no-JS posts; shared option lists in `lib/quoteOptions.ts`)
- Every form endpoint: same-origin check (403), content-type check (415), Content-Length required and capped (411/413), rate limit keyed on the proxy-seen IP instead of the forgeable left-most `X-Forwarded-For`
- Content-Security-Policy; SMTP requires STARTTLS on port 587; reply-to set as `{ name, address }`
- Intro respects reduced motion before hydration and can be skipped with Escape; header logo returns to the top of the page
- `lib/company.ts` as the single source of contact data; English-only pages listed once in the sitemap; `/assets` media cached

## 2026-11 - Security, platform and internationalization overhaul

**Security hotfix**
- Next.js patched (critical RCE advisory); production audit went from 10 vulnerabilities (1 critical) to 0
- Form endpoints hardened: HTML escaping in emails, header-injection protection, server-side field/file validation, rate limiting (per IP and per recipient), body-size caps, shared SMTP transport
- Removed the real SMTP password from `.env.local.example` (**rotate it; it remains in git history**), the personal Gmail fallback recipient, the IP-geolocation call and the hotlinked 404 image
- Added security headers (nosniff, frame, referrer, permissions, HSTS)

**Platform**
- Next.js 15 → 16, Zod 3 → 4, react-hook-form resolvers 3 → 7, Nodemailer 7 → 10, Tailwind 4.3, three 0.187, Vitest 5; Node 22 in Docker/CI; `middleware.ts` → `proxy.ts`; flat ESLint config
- Removed unused packages (`leva`, `qrcode`, `mini-svg-data-uri`, duplicate `motion`), dead components and leftover template content (an Aceternity timeline was live on the company page)
- Dockerfile: Node 22, sharp musl binary chosen per architecture, `NEXT_PUBLIC_*` build args

**Forms**
- One Zod schema per form shared by browser and server (`lib/schemas`), one email layout + a template per form (`lib/server/email`), one mail transport; the four routes went from ~1,240 to ~170 lines
- Optional Cloudflare Turnstile CAPTCHA on all forms
- Application IDs now match across the HR email, the applicant's email and the thank-you page

**Rendering and structure**
- Home, careers, contact, fire protection and intelligent building are now pre-rendered (they were rendered per request); job pages are pre-rendered with real 404s
- Large files split (apply form 1,149 → 444 lines + modules; IT form 885 → 510), duplicated pinned-showcase code shared, presentation pages moved to server components
- All internal links now keep the visitor's language; navbar active state works on direct loads

**Internationalization and SEO**
- Careers job details, apply form, thank-you page and **visitor confirmation emails** translated into de, fr, it, da, no, nl
- Localized titles/descriptions, canonical + hreflang, sitemap (98 URLs), robots, social preview image, Organization JSON-LD, manifest fix
- Legal notice and privacy policy remain English-only (need a qualified legal translation)

**Quality**
- 155 automated tests (sanitizers, schemas, translation-file integrity, email templates, API routes), a 568-check smoke test with a fake SMTP server, CI pipeline (lint, types, tests, audit, build, smoke, Docker) that gates deploys, Dependabot
- Documentation rewritten against the current code

---

## 2025-02-22 - UI Refinements

- Edited performance settings ("prefurmice")
- Updated navbar: added Workwear shop button (links to 8bc.store), removed Intelligent Building from main nav
- Added compact HBC Shop button to navbar for both desktop and mobile
- Reverted background boxes grid to original 150x100 configuration
- Increased background boxes grid for better visibility

## 2025-02 - Performance Optimizations

- Major performance optimizations across the application
- Fixed TypeScript bugs and animation issues
- Optimized bundle size with dynamic imports
- Package import optimization for large libraries (lucide-react, tabler/icons, framer-motion, drei)

## 2025-02 - Fire Protection Badge

- Added floating fire-protection.tech badge with smooth animations
- Fixed TypeScript error in FireProtectionBadge transition
- Edited fire protection link in navbar
- Dynamic import for the badge component (code-splitting)

## 2025-01 - Email System & Branding

- Updated email templates and logo assets
- Configured dual-email system for all form endpoints
- Styled HTML email templates with gradient headers
- Added Reply-To headers for easy reply to senders

## 2025-01 - Careers Application System

- Built multi-step job application form
- Implemented file upload with drag-and-drop (CV + additional files)
- Created 3 job listings: Industrial Electrician, Mechanic, Programmer
- Added job detail pages with responsibilities, qualifications, benefits
- Integrated Nodemailer SMTP for application submission
- Built HR notification emails with file attachments
- Built applicant confirmation emails with next-steps timeline
- Created "Thank You" confirmation page with application ID
- Added application form validation with Zod schemas
- Created CAREERS_SETUP.md and CAREERS_BEST_PRACTICES.md documentation
- Edited the apply page flow and UX

## 2025-01 - Loading & Error Pages

- Created custom branded loading animation (HBCGrandLoaderFull)
- Minimum 500ms display with configurable reveal direction
- Added custom 404 page with animations and navigation
- Fixed 404 routing bug

## 2025-01 - Internationalization (i18n)

- Added next-intl integration with 7 languages
- Created translation files for: English, German, French, Italian, Danish, Norwegian, Dutch
- Translated home page content across all languages
- Translated preloading/loader text
- Extended translations to all service pages
- Implemented locale-aware routing with `as-needed` prefix strategy
- Added language switcher dialog in navbar

## 2025-01 - IT Solutions Page

- Created IT Solutions service page
- Built 6-step multi-page client form (ClientForm.tsx)
- Added service categories: Software, Cloud/DevOps, AI, Security, Data, Web3
- Implemented capabilities grid and FAQ accordion
- Added Zod-validated contact form

## 2025-01 - Core Pages & Features

- Built home page with animated hero, core services, about, values sections
- Created Industrial Maintenance page with pinned showcase
- Created Fire Protection service page
- Created Intelligent Building service page
- Created Company/About page with timeline and team showcase
- Created Contact page with service selection form
- Created Corporate/Meeting Request page with scheduling form
- Created Privacy Policy page
- Built newsletter subscription system in footer

## 2024-12 - Initial Setup & Infrastructure

- Initialized Next.js 15 project with App Router
- Configured TypeScript strict mode
- Set up Tailwind CSS v4 with OKLCH color theme
- Integrated shadcn/ui component library (New York style)
- Set up Three.js + React Three Fiber for 3D logo
- Created glassmorphic navbar with mobile drawer
- Built cinematic footer component
- Set up Lenis smooth scrolling
- Configured MXroute SMTP integration
- Set up GitHub Actions CI/CD pipeline
- Configured standalone output for production deployment
- Created environment variable template (.env.local.example)
- Set up image optimization (AVIF, WebP, Sharp)
- Configured aggressive caching for static assets
