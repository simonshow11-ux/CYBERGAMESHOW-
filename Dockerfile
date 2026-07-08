# syntax=docker/dockerfile:1
# CYBERSHOW Interactive 2026 — Production image for Fly.io
# Multi-stage: builder compiles native deps + Vite build, runner ships only what's needed.

FROM node:22-bookworm-slim AS base
WORKDIR /app

# ------------------------------------------------------------
# Builder stage — install build toolchain for better-sqlite3 and easymidi (RtMidi/ALSA)
# ------------------------------------------------------------
FROM base AS builder
RUN apt-get update && apt-get install -y --no-install-recommends \
      python3 \
      make \
      g++ \
      pkg-config \
      libasound2-dev \
    && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
RUN npm ci

COPY tsconfig.json tsconfig.node.json vite.config.ts tailwind.config.js postcss.config.js index.html ./
COPY drizzle.config.ts ./
COPY src ./src
COPY public ./public
COPY server ./server
COPY scripts ./scripts

RUN npm run build

# ------------------------------------------------------------
# Runner stage — minimal runtime, ALSA shared lib only (easymidi degrades gracefully)
# ------------------------------------------------------------
FROM base AS runner
ENV NODE_ENV=production
RUN apt-get update && apt-get install -y --no-install-recommends \
      libasound2 \
      tini \
    && rm -rf /var/lib/apt/lists/*

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/server ./server
COPY --from=builder /app/src ./src
COPY --from=builder /app/scripts ./scripts
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/tsconfig.json ./tsconfig.json

EXPOSE 3000

# tini reaps zombie procs (Node + tsx + child mediaffmpeg).
ENTRYPOINT ["/usr/bin/tini", "--"]
CMD ["npx", "tsx", "server/index.ts"]
