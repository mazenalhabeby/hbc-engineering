#!/usr/bin/env bash
# Build and start the checked-out commit on the production server, with a health check and
# automatic rollback. Run from the repo root on the server, after the commit is checked out
# (see .github/workflows/deploy.yml). The site keeps serving the old container while building.
set -euo pipefail
cd "$(dirname "$0")/.."

IMAGE=hbc-engineering-app
URL=http://127.0.0.1:3500/
log() { printf '[deploy] %s\n' "$*"; }

[ -f .env.local ] || { log ".env.local is missing"; exit 1; }

# Build args: the public values come from .env.local (quotes stripped). Never print them.
for name in NEXT_PUBLIC_SITE_URL NEXT_PUBLIC_TURNSTILE_SITE_KEY; do
  value=$(grep -E "^${name}=" .env.local | tail -n1 | cut -d= -f2- | sed -E "s/^['\"]//; s/['\"]$//" || true)
  [ -n "$value" ] && export "$name=$value"
done

# Rollback target: $IMAGE:stable is the last image that passed the health check. On the very first
# run of this script, the image serving the site now is taken as stable.
if ! docker image inspect "$IMAGE:stable" >/dev/null 2>&1 && docker image inspect "$IMAGE:latest" >/dev/null 2>&1 \
   && [ "$(curl -s -o /dev/null -w '%{http_code}' "$URL" || true)" = "200" ]; then
  docker tag "$IMAGE:latest" "$IMAGE:stable"
fi

old_id=$(docker image inspect -f '{{.Id}}' "$IMAGE:stable" 2>/dev/null || true)

log "building $(git rev-parse --short HEAD)"
docker compose build app

log "starting"
docker compose up -d --no-build --force-recreate app

healthy() {
  for _ in $(seq 1 30); do
    code=$(curl -s -o /dev/null -w '%{http_code}' "$URL" || true)
    [ "$code" = "200" ] && return 0
    sleep 2
  done
  return 1
}

if healthy; then
  log "healthy: $URL answers 200"
  docker tag "$IMAGE:latest" "$IMAGE:stable"
  # Delete only the image this deploy replaced (the server is shared: never prune other images).
  new_id=$(docker image inspect -f '{{.Id}}' "$IMAGE:latest")
  if [ -n "$old_id" ] && [ "$old_id" != "$new_id" ]; then docker rmi "$old_id" >/dev/null 2>&1 || true; fi
  exit 0
fi

log "NOT healthy after 60s; rolling back"
docker compose logs --tail=50 app || true
if docker image inspect "$IMAGE:stable" >/dev/null 2>&1; then
  docker tag "$IMAGE:stable" "$IMAGE:latest"
  docker compose up -d --no-build --force-recreate app
  healthy && log "rolled back to the last healthy image" || log "rollback is not healthy either: check now"
fi
exit 1
