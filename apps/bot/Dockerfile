# ─── Stage 1: Dependencies ───────────────────────────────────────────────────
FROM node:20-alpine AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

COPY package*.json ./
COPY apps/bot/package*.json ./apps/bot/
RUN npm ci --workspace=@nextfly/bot --include-workspace-root

# ─── Stage 2: Builder ────────────────────────────────────────────────────────
FROM node:20-alpine AS builder
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/apps/bot/node_modules ./apps/bot/node_modules
COPY . .

RUN npm run build --workspace=@nextfly/bot

# ─── Stage 3: Development ────────────────────────────────────────────────────
FROM node:20-alpine AS development
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/apps/bot/node_modules ./apps/bot/node_modules
COPY . .

EXPOSE 3002
CMD ["npx", "tsx", "apps/bot/src/index.ts"]

# ─── Stage 4: Production ─────────────────────────────────────────────────────
FROM node:20-alpine AS production
RUN apk add --no-cache curl && \
    addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 botuser

WORKDIR /app

COPY --from=builder --chown=botuser:nodejs /app/apps/bot/dist ./dist
COPY --from=builder --chown=botuser:nodejs /app/node_modules ./node_modules

USER botuser

EXPOSE 3002
ENV NODE_ENV=production

CMD ["node", "dist/index.js"]
