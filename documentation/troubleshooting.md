# Troubleshooting

## Infrastructure Issues

| Problem | Cause | Solution |
|---------|-------|----------|
| `npm install` fails | Corrupted cache or lockfile | `npm cache clean --force && rm -rf node_modules package-lock.json && npm install` |
| Port 3000 in use | Another process on the port | `lsof -i :3000` then `kill -9 <PID>` |
| Build fails | TypeScript or lint errors | Run `npm run check` (lint + typecheck + tests) to find them |
| `Cannot find module './x.png'` in `tsc` | `next-env.d.ts` not generated yet (it is git-ignored) | `npm run typecheck` runs `next typegen` first; or run `npm run dev` / `npm run build` once |
| Build OOM | Not enough memory | `NODE_OPTIONS=--max-old-space-size=4096 npm run build` |
| Turbopack crash | Incompatible package | Try without Turbopack: modify `dev` script to `next dev` |
| Module not found | Missing dependency | `npm install` then restart dev server |

## SMTP / Email Issues

| Problem | Cause | Solution |
|---------|-------|----------|
| "Connection timeout" | Firewall blocking port 587 | Check firewall rules, allow outbound 587 |
| "Authentication failed" | Wrong credentials | Verify `SMTP_USER` and `SMTP_PASSWORD` in `.env.local` |
| "Connection refused" | Wrong host or port | Check `SMTP_HOST` / `SMTP_PORT` (and that nothing is blocking the connection) |
| `SMTP is not configured` in the logs | `SMTP_HOST`, `SMTP_USER` or `SMTP_PASSWORD` missing | Set all three (forms return a generic 500 until you do) |
| `X is no longer read; use Y instead` (or `is an old name`) in the logs | An env name from an older version (`CONTACT_TO`, `CONTACT_FROM`, `SMTP_PASS`, `CONTACT_DRY_RUN`) | Rename it as the message says |
| No form mail arrives, logs say `dry run, not sent` | `MAIL_DRY_RUN=1` (or the old `CONTACT_DRY_RUN=1`) is set | Remove it in production |
| "ECONNRESET" | SSL/TLS mismatch | For port 587: `SMTP_SECURE=false`. For port 465: `SMTP_SECURE=true` |
| Emails go to spam | Domain reputation | Add SPF/DKIM records, use verified from address |
| No emails received | Wrong recipient | Check `*_RECIPIENT_EMAIL` vars in `.env.local` |
| Attachments missing | File too large or wrong type | Check file size (<10MB) and type (PDF, DOC, DOCX, images, ZIP) |

### Test SMTP Connection

```bash
# Quick connectivity test
telnet <SMTP_HOST> 587

# If telnet is not available
nc -zv <SMTP_HOST> 587
```

## API Issues

| Problem | Cause | Solution |
|---------|-------|----------|
| 400 on contact form | Honeypot triggered or missing fields | Ensure `website` field is empty, `name`/`email` filled, consent ticked |
| 429 "Too many requests" | Rate limit: 5/hour/IP, 3/hour per recipient address | Wait an hour, or restart the server in development (the limiter is in memory) |
| 400 "Please complete the CAPTCHA" / "CAPTCHA verification failed" | `TURNSTILE_SECRET_KEY` is set but the token is missing/expired | Make sure `NEXT_PUBLIC_TURNSTILE_SITE_KEY` was set **at build time**; tokens are single-use and expire after a few minutes |
| 413 "Payload too large" | Body above the limit (100 KB; 36 MB for applications) | Reduce the attachment sizes (max 10 MB per file, 35 MB together) |
| 403 "Forbidden" on a form | The browser sent an `Origin` of another host (form embedded elsewhere, or a proxy rewriting `Host`) | Post from the site itself; make the proxy pass the original `Host` |
| 415 "Unsupported content type" | Body sent as e.g. `text/plain` | Send FormData, URL-encoded or (corporate, quote form) JSON |
| 411 "Content-Length required" | Chunked upload without a length | Send a normal request body (browsers always do) |
| Confirmation email in English | The form didn't send a supported `locale` (or the language has no email text) | Check the page URL prefix; unknown locales fall back to English by design |
| 400 on application | Missing CV file | CV file is required |
| 400 "consent" error | Checkbox not checked | Ensure consent checkbox is checked |
| 500 on form submit | SMTP error | Check terminal logs for SMTP error details |
| Form submits but no email | SMTP success but wrong recipient | Verify recipient email in `.env.local` |

## Web / Frontend Issues

| Problem | Cause | Solution |
|---------|-------|----------|
| 3D logo not rendering | WebGL not supported | Check browser supports WebGL 2.0, update GPU drivers |
| 3D logo missing | GLB file not found | Verify `/public/hbc-logo.glb` exists |
| Animations janky | Too many concurrent animations | Reduce motion: check `prefers-reduced-motion` support |
| Translations missing | Key not in message file | Add the missing key to all 7 `messages/*.json` files |
| Wrong language shown | Locale not detected | Check URL prefix, clear browser cookies |
| Clicking a link switches to English | An internal link uses `next/link` (drops the prefix) | Import `Link` from `@/i18n/navigation` instead |
| `tests/messages.test.ts` fails | A translation file drifted from English | The failure names the locale and key: add the missing key, fix the `{placeholder}`/`<tag>` to match English, or remove the stale key |
| Email text shows `{name}` or odd characters | ICU placeholder typo or an apostrophe before `{` in a message | Fix the string in the `email` namespace; the message tests catch this |
| Navbar not visible | Z-index conflict | Navbar is `z-40`, ensure nothing overlaps |
| Mobile menu broken | Portal not mounted | Check `document.body` is available (client-side only) |
| Images not loading | Remote image host not allowed | Only local images are allowed by default; add the host to `images.remotePatterns` in `next.config.ts` |
| Fonts not loading | Font files failed to build | Fonts are self-hosted by `next/font` at build time; rebuild and check the build log |
| 404 on valid page | Locale not recognized | Ensure locale is one of: en, de, fr, it, da, no, nl |

## Deployment Issues

| Problem | Cause | Solution |
|---------|-------|----------|
| GitHub Action fails at SSH | Wrong secrets | Verify `SSH_PRIVATE_KEY`, `SSH_USER`, `SSH_HOST` in repo settings |
| SSH "host key verification" | Server not in known_hosts | The workflow handles this; check `ssh-keyscan` step |
| Deploy fails at `git checkout` | Untracked `Dockerfile` / `docker-compose.yml` in `/opt/hbc-engineering` (first deploy only) | Move them aside, see deployment.md "The server" |
| Deploy says "NOT healthy … rolling back" | The new build does not answer on port 3500 within 60 s | The old image is back online; read the printed container logs |
| Site down after deploy | Build error on server | SSH in and check logs, run build manually |
| Canonical/OG URLs say `localhost` | `NEXT_PUBLIC_SITE_URL` not set at build time | Pass it as a Docker **build arg** (see [deployment.md](./deployment.md)); runtime env vars don't affect `NEXT_PUBLIC_*` |
| Image optimization 500 in Docker | sharp's musl binary missing | The Dockerfile installs it per architecture; rebuild without cache |
| Deploy didn't run after a merge | The CI `verify` job failed | Open the failed run in GitHub Actions; fix and push |

---

## Debugging Commands

### Check Dev Server Logs

```bash
# Start with verbose output
npm run dev
# Errors will appear in the terminal
```

### Check Production Build

```bash
npm run build
# TypeScript and build errors will appear
```

### Lint the Codebase

```bash
npm run lint
```

### Run the Tests

```bash
npm test                      # unit + route tests
npm run test:smoke            # against a running server (BASE_URL=http://localhost:3000)
```

### Check Environment Variables

```bash
# Verify .env.local exists and has values
cat .env.local | grep -v PASSWORD
```

### Check Node.js Version

```bash
node --version  # 22.x
npm --version   # 10+
```

---

## Full Dev Environment Reset

If everything is broken and you need a clean start:

```bash
# 1. Stop any running processes
pkill -f "next dev" 2>/dev/null

# 2. Remove build artifacts and dependencies
rm -rf .next node_modules

# 3. Clear npm cache
npm cache clean --force

# 4. Reinstall dependencies
npm install

# 5. Verify environment file
cp .env.local.example .env.local
# Edit .env.local with your credentials

# 6. Start fresh
npm run dev
```
