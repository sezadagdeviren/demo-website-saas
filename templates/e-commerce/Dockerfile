FROM node:20-alpine AS base

FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages ./packages
COPY templates/e-commerce ./templates/e-commerce

RUN corepack enable && pnpm install --frozen-lockfile

FROM base AS builder
WORKDIR /app
COPY --from=deps /app ./
WORKDIR /app/templates/e-commerce
RUN corepack enable && npx prisma generate --schema=../../packages/database/prisma/schema.prisma && pnpm build

FROM base AS runner
WORKDIR /app

ENV NODE_ENV production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/templates/e-commerce/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/templates/e-commerce/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/templates/e-commerce/.next/static ./templates/e-commerce/.next/static

USER nextjs

EXPOSE 3002
ENV PORT 3002
ENV HOSTNAME "0.0.0.0"

CMD ["node", "templates/e-commerce/server.js"]
