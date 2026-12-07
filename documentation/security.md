# Security

## Controls in place

| Area | Control | Where |
|---|---|---|
| **Secrets** | SMTP and other credentials only via environment variables; `.env.local` is git-ignored; `.env.local.example` contains placeholders only | `.env.local.example` |
| **Input handling** | Every field is trimmed, stripped of control characters, length-capped and validated server-side with Zod; non-string values are rejected | `lib/schemas/*`, `lib/sanitize.ts` |
| **Email injection (HTML)** | All user values are HTML-escaped in email HTML; `javascript:`/`data:` links are dropped (`safeUrl`) | `lib/server/email/*` |
| **Email injection (headers)** | CR/LF removed from single-line fields, so subjects and addresses can't inject headers (`Bcc:` etc.) | `clean()` |
| **Mail abuse** | Rate limit 5/hour/IP and 3/hour per recipient address; body-size caps; honeypot field; optional Cloudflare Turnstile (fails closed once configured) | `lib/server/security.ts`, `turnstile.ts` |
| **Uploads** | Server-side extension allow-list, 10 MB per file, max 5 extra files; sanitised attachment names; files are only emailed, never stored or served | `lib/schemas/apply.ts`, `app/api/apply` |
| **Error handling** | 500s are generic; internals only in development | `lib/server/forms.ts` |
| **Privacy** | No third-party calls at runtime from the forms (the former IP-geolocation lookup was removed); no analytics; fonts self-hosted; country pre-selected from the browser language | |
| **HTTP headers** | `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (camera/mic/geolocation off), `Strict-Transport-Security` (2 years) | `next.config.ts` |
| **Dependencies** | `npm audit --omit=dev --audit-level=high` runs in CI; Dependabot opens weekly update PRs | `.github/` |
| **Deploys** | Deploy only runs after lint, types, tests, build, smoke test and Docker build pass | `.github/workflows/deploy.yml` |

## Known limits (accepted or to be aware of)

* **Rate limiting is in memory.** It works for the current single-container deployment but resets on restart and is not shared between instances. If you scale horizontally, move it to a shared store (e.g. Redis).
* **Turnstile is optional until configured.** Until `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (build time) and `TURNSTILE_SECRET_KEY` are set, only the honeypot and rate limits protect the forms.
* **The CSP allows inline scripts and styles.** Pages are prerendered, so per-request nonces would force every page to render dynamically. The policy (in `next.config.ts`) therefore uses `'unsafe-inline'` for scripts and styles, but locks everything else to this site plus Cloudflare Turnstile and the Google Maps embed, and sets `object-src 'none'`, `base-uri 'self'`, `form-action 'self'` and `frame-ancestors 'self'`. Moving to nonces is possible later if the pages become dynamic.
* **No `'unsafe-eval'` in production.** zod 4 would otherwise probe `new Function` once and trigger a CSP report on every page with a form, so `lib/zod.ts` turns on zod's jitless mode. Import `z` from `@/lib/zod`, not from `"zod"`.
* **Cloudflare injects a script.** Email Obfuscation is on for the zone and adds `/cdn-cgi/scripts/.../email-decode.min.js`. It is same-origin, so `script-src 'self'` covers it. If Rocket Loader, Web Analytics or Zaraz are switched on later, add their hosts to the policy.
* **`cf-connecting-ip` is trusted for rate limiting.** That is safe because the origin is reachable through Cloudflare alone: since 2026-12-07 the server's nginx site config drops every connection that does not come from Cloudflare's IP ranges (`$from_cloudflare`, list refreshed by a cron job). Keep the DNS records proxied (orange cloud); turning the proxy off would lock every visitor out.
* **Confirmation emails go to the address entered.** Rate limits per recipient bound abuse, but a visitor can still trigger up to 3 confirmation emails/hour to someone else's address.
* **Uploads are validated by extension and size, not by content.** Files are never opened or stored by the server; scanning is the mailbox provider's job.
* **Audit status.** Production dependencies: 0 known vulnerabilities (CI enforces this). The full `npm audit` reports 8 moderate findings that are all one dev-only chain: `minimatch` inside `typescript-eslint` (via `eslint-config-next`). It is never shipped, and the suggested "fix" would downgrade Next.js, so it is intentionally left until `eslint-config-next` updates.
* **Legal/Privacy pages are English-only** pending a qualified translation (compliance, not a code issue).

## Credentials hygiene

* An older version of `.env.local.example` contained a real SMTP password. It was removed from the file but **remains in git history**, so that mailbox password must be treated as compromised and rotated (done outside the repo). Don't paste real values into the example file.
* Use separate credentials for production and development; development should point at `scripts/smtp-sink.mjs`.

## Reporting

Report suspected vulnerabilities privately to the team lead; do not open a public issue.
