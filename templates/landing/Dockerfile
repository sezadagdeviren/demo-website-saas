FROM node:20-alpine AS base

# 1. Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Copy root package.json and workspace configuration
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
# Copy necessary packages
COPY packages ./packages
# Copy the template itself
COPY templates/landing ./templates/landing

# Install dependencies using pnpm
RUN corepack enable && pnpm install --frozen-lockfile

# 2. Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app ./
WORKDIR /app/templates/landing
RUN corepack enable && npx prisma generate --schema=../../packages/database/prisma/schema.prisma && \
    DATABASE_URL="postgresql://postgres:postgres@localhost:5432/dummy" pnpm build

# 3. Production image, copy all the files and run next
FROM base AS runner
WORKDIR /app

RUN apk add --no-cache openssl libc6-compat

ENV NODE_ENV production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/templates/landing/public ./public

# Automatically leverage output traces to reduce image size
# https://nextjs.org/docs/advanced-features/output-file-tracing
COPY --from=builder --chown=nextjs:nodejs /app/templates/landing/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/templates/landing/.next/static ./templates/landing/.next/static

USER nextjs

EXPOSE 3004

ENV PORT 3004
ENV HOSTNAME "0.0.0.0"

CMD ["node", "templates/landing/server.js"]
