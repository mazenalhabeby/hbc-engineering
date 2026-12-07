# Contributing to HBC Engineering

## Quick Start

```bash
git clone <REPO_URL>
cd hbc
npm install
cp .env.local.example .env.local
# Edit .env.local with SMTP credentials
npm run dev
```

Open http://localhost:3000

---

## Code Conventions

### Principles

- **TypeScript strict mode** -- no `any` types, all props typed
- **Server Components by default** -- only use `"use client"` when needed (forms, animations, hooks)
- **Tailwind CSS** -- no external CSS files for component styling (globals.css is the exception)
- **shadcn/ui** -- use existing Radix-based components before building custom ones

### File Naming

| Type | Convention | Example |
|------|-----------|---------|
| Pages | `page.tsx` in route directory | `app/(legacy)/[locale]/contact/page.tsx` |
| Layouts | `layout.tsx` in route directory | `app/(legacy)/[locale]/layout.tsx` |
| API Routes | `route.ts` in api directory | `app/api/contact/route.ts` |
| Components | PascalCase | `ContactForm.tsx`, `GlassCard.tsx` |
| UI Components | lowercase (shadcn convention) | `components/ui/button.tsx` |
| Utilities | camelCase | `lib/utils.ts` |
| Hooks | `use-` prefix, kebab-case | `hooks/use-outside-click.tsx` |
| Translations | locale code | `messages/en.json` |
| Zod schemas | lowercase, one per form | `lib/schemas/contact.ts` |
| Tests | `*.test.ts` in `tests/` | `tests/schemas.test.ts` |
| Config | camelCase | `config/site.ts` |

### Component Pattern

```typescript
// Server Component (default)
import { useTranslations } from 'next-intl';

export default function MyPage() {
  const t = useTranslations('myPage');
  return <div>{t('title')}</div>;
}

// Client Component (when interactivity needed)
"use client";

import { useState } from 'react';

export default function MyForm() {
  const [value, setValue] = useState('');
  return <input value={value} onChange={(e) => setValue(e.target.value)} />;
}
```

### API Response Format

All API routes return JSON:

```typescript
// Success
return NextResponse.json(
  { success: true, message: "...", ...data },
  { status: 200 }
);

// Validation Error
return NextResponse.json(
  { error: "Missing required fields: ..." },
  { status: 400 }
);

// Server Error
return NextResponse.json(
  {
    error: "An unexpected error occurred. Please try again later.",
    details: process.env.NODE_ENV === "development" ? errorMessage : undefined
  },
  { status: 500 }
);
```

### Frontend Conventions

- Use `cn()` from `lib/utils.ts` for conditional classNames
- Use `useTranslations()` for all user-facing text
- Use `next/image` for all images (never raw `<img>`)
- Use `Link` from `@/i18n/navigation` for internal navigation (**never `next/link`**: it drops the language prefix)
- Use `next/font` for fonts (never external `<link>` tags)
- Prefer `dynamic()` imports for heavy components
- Keep animations accessible (respect `prefers-reduced-motion`)

---

## Git Workflow

### Branch Naming

```
feature/short-description    # New features
fix/short-description        # Bug fixes
refactor/short-description   # Code refactoring
docs/short-description       # Documentation changes
```

### Commit Message Format

```
<type>: <short description>

Types:
- add: new feature or page
- update: changes to existing feature
- fix: bug fix
- edit: minor content/style changes
- refactor: code restructuring
- docs: documentation only
```

Examples:
```
add: Danish translation of the careers pages
fix: navbar active item missing on direct page load
refactor: extract shared pinned showcase component
update: rate limit for the newsletter endpoint
```

### PR Process

1. Create a feature branch from `main`
2. Make your changes
3. Run `npm run check` (lint + typecheck + tests); fix anything it reports
4. Push your branch and open a PR: CI runs the same checks plus build, a smoke test and a Docker build
5. Fill out the PR template
6. Request review from a team member
7. Merge after approval and green CI
8. Deployment happens automatically on push to `main`, **only if CI passes**

---

## How-To Guides

### Add a New Page

1. Create `app/(legacy)/[locale]/my-page/page.tsx`. Server component by default; call `setRequestLocale` so the page is pre-rendered per language:
   ```typescript
   import { use } from 'react';
   import { useTranslations } from 'next-intl';
   import { setRequestLocale } from 'next-intl/server';
   import { routeMetadata } from '@/lib/seo';

   export const generateMetadata = routeMetadata('myPage', '/my-page');

   export default function MyPage({ params }: { params: Promise<{ locale: string }> }) {
     const { locale } = use(params);
     setRequestLocale(locale);
     const t = useTranslations('myPage');
     return <main>{t('title')}</main>;
   }
   ```
   (For a **client** page, put the `generateMetadata` export in a sibling `layout.tsx`: see `app/(legacy)/[locale]/company/layout.tsx`.)
2. Add the page text to **all 7** `messages/*.json` (`myPage.*`) **and** an entry `meta.pages.myPage` with `title` and `description` (about 150 characters).
3. Add `'myPage'` to `PageKey` and `'/my-page'` to `PUBLIC_PATHS` in `lib/seo.ts` (this puts it in the sitemap with all language alternates).
4. Add the route to `lib/urls.ts`; optionally add it to `components/navbar/Navbar.tsx`.
5. `npm test`: the message tests tell you if a language is missing keys.

### Add an API Endpoint / Form

Follow the existing four routes. Each one has the same shape:

1. **Schema:** `lib/schemas/<name>.ts` with Zod (`text()`, `requiredText()`, `emailField()`, `localeField` from `./common`). Use it in the browser form too.
2. **Route:** `app/api/<name>/route.ts`: `tooLarge()` → parse → honeypot → `verifyTurnstile()` → `parseInput(schema, …)` → `guard()` → build emails → send. Copy `app/api/contact/route.ts`.
3. **Email:** `lib/server/email/<name>.ts` returning `{ office, confirmation }`. Escape every user value with `esc()` (the layout helpers do it for you); visitor-facing wording goes in `messages/*.json` under `email.*`.
4. **Tests:** add cases to `tests/routes.test.ts` and `tests/emails.test.ts`.
5. **Docs:** add the endpoint to `documentation/api-reference.md`.

### Add a New Translation Key

1. Add the key to **all 7** message files (`messages/en.json`, `de`, `fr`, `it`, `da`, `no`, `nl`) with the same placeholders (`{name}`) and tags (`<b>…</b>`).
2. Use it: `const t = useTranslations('myPage'); t('heading')`.
3. `npm test` fails with the exact locale/key if anything is missing, empty or has mismatched placeholders. Email strings must not contain `<` or `&`.

### Add a New Job Listing

1. Add the English data to `app/(legacy)/[locale]/careers/jobsData.ts` (slug, title, responsibilities, qualifications, preferred, benefits, …). It is also the fallback.
2. Add the same job under `careers.jobs.<slug>` in **all 7** `messages/*.json` (title, location, type, hours, travel, summary, tags, responsibilities, qualifications, preferred, benefits). `tests/messages.test.ts` fails if a locale is missing the content.
3. The listing, detail page, apply page, sitemap entry and SEO metadata are generated from the slug.

### Add a shadcn/ui Component

```bash
npx shadcn@latest add <component-name>
```

This adds the component to `components/ui/` and installs any required Radix primitives.

---

## Security Checklist Before PR

- [ ] No credentials or secrets in code (use `.env.local`)
- [ ] No `console.log` with sensitive data
- [ ] All user inputs validated server-side
- [ ] File uploads checked for type and size
- [ ] Honeypot fields preserved on public forms
- [ ] No `dangerouslySetInnerHTML` with user input
- [ ] External links have `rel="noopener noreferrer"`
- [ ] Images use `next/image` component
- [ ] New environment variables added to `.env.local.example` and the README table
- [ ] Any new user-controlled value in an email goes through `esc()`
- [ ] Internal links use `Link` from `@/i18n/navigation`
- [ ] `npm run check` passes
