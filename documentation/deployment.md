# Deployment

## How a deploy happens

```
"Run workflow" on Deploy HBC Site (Actions tab, manual)
   │
   ▼
 verify  (.github/workflows/ci.yml, reused by deploy.yml)
   ├─ lint · typecheck · tests · npm audit (prod) · build · smoke test (real server + SMTP sink)
   └─ docker: build the image, run it, smoke-test it
   │  all green?
   ▼
 deploy  (.github/workflows/deploy.yml)
   ├─ SSH agent with SSH_PRIVATE_KEY, trust host key, SSH smoke test
   └─ ssh $SSH_USER@$SSH_HOST:
        cd /opt/hbc-engineering
        git fetch && git checkout --detach <the commit CI verified>
        bash scripts/deploy.sh   → build, start, health check, roll back if unhealthy
```

Deploys are **manual** on purpose (a push to `main` does not go live by itself). To deploy every push instead, add `push: { branches: [main] }` to `on:` in `deploy.yml`.

A failing check blocks the deploy. Pull requests run the same `verify` workflow, so problems show up before merging. **Branch protection** (require the `CI` checks before merging to `main`) is a repository setting, not code. It's recommended.

### Required GitHub secrets

| Secret | Description |
|---|---|
| `SSH_PRIVATE_KEY` | Private key for the deploy user |
| `SSH_USER` / `SSH_HOST` | Server login and address |

### The server

The live site runs on the shared production server in `/opt/hbc-engineering` (a git checkout of this repository), as the compose service `app` from [`docker-compose.yml`](../docker-compose.yml), published on `127.0.0.1:3500` behind nginx and Cloudflare. Secrets live in `/opt/hbc-engineering/.env.local` (compose `env_file`; values containing `$` must be single-quoted).

[`scripts/deploy.sh`](../scripts/deploy.sh):

1. reads `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_TURNSTILE_SITE_KEY` from `.env.local` and passes them as **build args**;
2. builds the new image while the old container keeps serving;
3. recreates the container and polls `http://127.0.0.1:3500/` for up to 60 s;
4. healthy: tags the image `hbc-engineering-app:stable`. Not healthy: puts `:stable` (the last image that passed) back and restarts it.

The server checkout used to have untracked copies of `Dockerfile` and `docker-compose.yml`; they were moved to `/root/backups/hbc-engineering-predeploy-20261207-200329` before the first deploy of this pipeline (2026-12-07). If `git checkout` ever refuses to overwrite an untracked file, move that file aside the same way.

## Docker image

```bash
docker build \
  --build-arg NEXT_PUBLIC_SITE_URL=https://hbc-engineering.com \
  --build-arg NEXT_PUBLIC_TURNSTILE_SITE_KEY=<site key, optional> \
  -t hbc .
docker run -d -p 3000:3000 --env-file .env.local hbc
```

* **`NEXT_PUBLIC_*` values are compiled into the bundle at build time.** They must be build arguments, not runtime env vars. Without `NEXT_PUBLIC_SITE_URL` the canonical URLs, sitemap and social-preview URLs would default to `https://hbc-engineering.com` in production builds (and `http://localhost:3000` in development).
* Runtime secrets (SMTP, recipients, `TURNSTILE_SECRET_KEY`) are normal environment variables.
* Base image: `node:22-alpine`. The runtime stage installs the **musl build of sharp** for the machine's architecture, which makes Next.js image optimization work on Alpine.
* The container runs `next start` on port 3000 behind the server's reverse proxy. Rate limiting reads `cf-connecting-ip` (Cloudflare), then `x-real-ip`, then the right-most `X-Forwarded-For` entry, so the proxy must set `X-Real-IP` / append to `X-Forwarded-For`.
* SMTP on port 587 requires STARTTLS (`requireTLS`); a loopback host such as the test sink is exempt.

## Environment variables

See the table in the [README](../README.md#configuration). For production:

* Use the production mailbox credentials for `SMTP_*`.
* Point all `*_RECIPIENT_EMAIL` variables at real inboxes (the defaults are `office@` / `careers@hbc-engineering.com`).
* Set `TURNSTILE_SECRET_KEY` (and build with `NEXT_PUBLIC_TURNSTILE_SITE_KEY`) to enable the CAPTCHA.
* Ensure outbound port **587** is open.

## Caching and images

`next.config.ts`:

| Path | Cache-Control |
|---|---|
| `/images/*`, `/hbc-logo.glb` | `public, max-age=31536000, immutable` |
| `/assets/*` (2026 homepage media; names not hashed) | `public, max-age=86400, stale-while-revalidate=604800` |
| `/_next/static/*` | set by Next.js: `public, max-age=31536000, immutable` |
| `/_next/image` | set by Next.js from `minimumCacheTTL`: `public, max-age=31536000, must-revalidate` (nginx caches these itself) |
| everything | security headers (see [security.md](./security.md)) |

On the server, nginx (`/etc/nginx/sites-available/hbc-engineering`) adds to that:

| Path | nginx |
|---|---|
| `/_next/image`, `/images/*`, `/_next/static/*` | cached by nginx itself (`hbc_img` cache); browsers get `public, max-age=31536000, immutable` |
| `/<file>.svg/png/ico/webp/jpg…` (files in the root of `public/`) | `public, max-age=86400, stale-while-revalidate=604800` |
| pages, API, everything else | `no-cache` (revalidate every time, so never stale; not `no-store`, which would disable the browser's back/forward cache) |

nginx sets no security headers itself: the app sends them on every response, so they appear once.

Images use AVIF/WebP at device sizes 640–1920 with a 1-year minimum cache TTL; only local images are allowed (no remote image hosts are configured).

## Rollback

A failed health check rolls back by itself. To go back by hand, on the server: `docker tag hbc-engineering-app:stable hbc-engineering-app:latest && docker compose up -d --no-build --force-recreate app`. To undo a change for good, revert the commit on `main` and run the deploy workflow again.

## Production checklist

- [ ] `NEXT_PUBLIC_SITE_URL` passed as a **build arg**
- [ ] SMTP credentials set and working (send a test through the contact form)
- [ ] Recipient variables point at real inboxes
- [ ] Turnstile keys configured: `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` both in `.env.local` (set both or neither: a secret without a site key makes every legacy form fail)
- [ ] TLS terminated at the reverse proxy; `X-Real-IP` and `X-Forwarded-For` forwarded; origin reachable only through Cloudflare
- [ ] GitHub secrets set (`SSH_PRIVATE_KEY`, `SSH_USER`, `SSH_HOST`); the server can `git fetch` from GitHub
- [ ] Branch protection requires the CI checks on `main`
- [ ] Outbound port 587 open; DNS points at the server
- [ ] After the deploy: `curl -sI https://hbc-engineering.com/assets/video/hero-loop.mp4` shows `Cache-Control: public, max-age=86400…` and, on a second request, `cf-cache-status: HIT`
- [ ] After the first deploy: open `/sitemap.xml`, `/robots.txt` and `/og.png`, and run `BASE_URL=https://hbc-engineering.com npm run test:smoke`
