# Deployment

## How a deploy happens

```
push to main
   │
   ▼
 verify  (.github/workflows/ci.yml, reused by deploy.yml)
   ├─ lint · typecheck · tests · npm audit (prod) · build · smoke test (real server + SMTP sink)
   └─ docker: build the image, run it, smoke-test it
   │  all green?
   ▼
 deploy  (.github/workflows/deploy.yml)
   ├─ SSH agent with SSH_PRIVATE_KEY, trust host key, SSH smoke test
   └─ ssh $SSH_USER@$SSH_HOST  "/srv/hbc-site/deploy.sh"
```

A failing check blocks the deploy. Pull requests run the same `verify` workflow, so problems show up before merging. **Branch protection** (require the `CI` checks before merging to `main`) is a repository setting, not code. It's recommended.

### Required GitHub secrets

| Secret | Description |
|---|---|
| `SSH_PRIVATE_KEY` | Private key for the deploy user |
| `SSH_USER` / `SSH_HOST` | Server login and address |

### The server side (not in this repo)

`/srv/hbc-site/deploy.sh` lives on the production server and is not versioned here. The repository ships a `Dockerfile`, which is the supported way to build the app; the script should build/pull that image and restart the container. If you change how the server builds, keep the **build arguments** below.

## Docker image

```bash
docker build \
  --build-arg NEXT_PUBLIC_SITE_URL=https://hbc-engineering.com \
  --build-arg NEXT_PUBLIC_TURNSTILE_SITE_KEY=<site key, optional> \
  -t hbc .
docker run -d -p 3000:3000 --env-file /srv/hbc-site/.env hbc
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
| `/images/*`, `/_next/static/*`, `/_next/image/*`, `/hbc-logo.glb` | `public, max-age=31536000, immutable` |
| everything | security headers (see [security.md](./security.md)) |

Images use AVIF/WebP at device sizes 640–1920 with a 1-year minimum cache TTL; only local images are allowed (no remote image hosts are configured).

## Rollback

Redeploy the previous image/commit through `deploy.sh`, or revert the commit on `main`: the revert goes through the same checks and deploys automatically.

## Production checklist

- [ ] `NEXT_PUBLIC_SITE_URL` passed as a **build arg**
- [ ] SMTP credentials set and working (send a test through the contact form)
- [ ] Recipient variables point at real inboxes
- [ ] Turnstile keys configured (site key at build, secret at runtime)
- [ ] TLS terminated at the reverse proxy; `X-Real-IP` and `X-Forwarded-For` forwarded; origin reachable only through Cloudflare
- [ ] GitHub secrets set; `/srv/hbc-site/deploy.sh` exists and is executable
- [ ] Branch protection requires the CI checks on `main`
- [ ] Outbound port 587 open; DNS points at the server
- [ ] After the first deploy: open `/sitemap.xml`, `/robots.txt` and `/og.png`, and run `BASE_URL=https://hbc-engineering.com npm run test:smoke`
