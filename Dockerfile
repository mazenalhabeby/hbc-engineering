FROM node:25-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# NEXT_PUBLIC_* values are inlined at build time, so they must be passed as build args:
#   docker build --build-arg NEXT_PUBLIC_SITE_URL=https://hbc-engineering.com \
#                --build-arg NEXT_PUBLIC_TURNSTILE_SITE_KEY=... .
ARG NEXT_PUBLIC_SITE_URL
ARG NEXT_PUBLIC_TURNSTILE_SITE_KEY
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL \
    NEXT_PUBLIC_TURNSTILE_SITE_KEY=$NEXT_PUBLIC_TURNSTILE_SITE_KEY
RUN npm run build

FROM node:25-alpine AS runner
ENV NODE_ENV=production
WORKDIR /app
COPY package.json package-lock.json ./
# Install prod deps, then force-install the musl sharp binary (x64 or arm64, matching
# the build machine) BY NAME so Next.js
# image optimization works on Alpine. The lockfile omits the linuxmusl-x64 variant, so
# `npm ci` leaves it out and `npm install sharp` is a no-op; installing the platform
# package directly pulls the matching libvips and makes require("sharp") load.
RUN npm ci --omit=dev \
 && SHARP_VER=$(node -p "require('./node_modules/sharp/package.json').version") \
 && SHARP_ARCH=$(case "$(uname -m)" in x86_64) echo x64 ;; aarch64) echo arm64 ;; esac) \
 && npm install --no-save --include=optional "@img/sharp-linuxmusl-${SHARP_ARCH}@${SHARP_VER}" \
 && node -e "require('sharp'); console.log('sharp loads OK in build')"
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
ENV PORT=3000
EXPOSE 3000
CMD ["node", "node_modules/next/dist/bin/next", "start", "-p", "3000"]
