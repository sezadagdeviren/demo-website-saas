# Dockerfile for Marketplace app in Monorepo
FROM node:20-alpine AS builder

RUN apk add --no-cache libc6-compat
RUN apk update
RUN npm install -g pnpm@10 turbo

WORKDIR /app

# Copy root configurations
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json turbo.json ./

# Copy packages and apps needed for the Frontend (Marketplace)
COPY apps/marketplace ./apps/marketplace
COPY packages/config ./packages/config
COPY packages/ui ./packages/ui

# Install dependencies for Marketplace specifically
RUN pnpm install --frozen-lockfile --filter @demo-saas/marketplace...

# Build-time arguments
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_MAIN_DOMAIN
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_MAIN_DOMAIN=$NEXT_PUBLIC_MAIN_DOMAIN

# Build the Frontend app
RUN pnpm --filter @demo-saas/marketplace build

# Final Stage
FROM node:20-alpine AS runner
WORKDIR /app
RUN npm install -g pnpm@10

# Copy built standalone app and dependencies
COPY --from=builder /app/apps/marketplace/.next/standalone ./
COPY --from=builder /app/apps/marketplace/.next/static ./apps/marketplace/.next/static
COPY --from=builder /app/apps/marketplace/public ./apps/marketplace/public

EXPOSE 3000
ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# Start the app using the standalone server
CMD ["node", "apps/marketplace/server.js"]
