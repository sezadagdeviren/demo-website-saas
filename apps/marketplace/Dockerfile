# Dockerfile for Marketplace app in Monorepo
FROM node:20-alpine AS builder

RUN apk add --no-cache libc6-compat
RUN apk update
RUN npm install -g pnpm turbo

WORKDIR /app

# Copy root configurations
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json turbo.json ./

# Copy packages and apps needed for the Frontend (Marketplace)
COPY apps/marketplace ./apps/marketplace
COPY packages/config ./packages/config
COPY packages/ui ./packages/ui

# Install dependencies for Marketplace specifically
RUN pnpm install --frozen-lockfile --filter @demo-saas/marketplace...

# Build the Frontend app
RUN pnpm --filter @demo-saas/marketplace build

# Final Stage
FROM node:20-alpine AS runner
WORKDIR /app
RUN npm install -g pnpm

# Copy built app and dependencies
COPY --from=builder /app ./

EXPOSE 3000
ENV NODE_ENV=production
ENV PORT=3000

# Start the app
CMD ["pnpm", "start", "--filter", "@demo-saas/marketplace"]
