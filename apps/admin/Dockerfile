# Dockerfile for Admin app in Monorepo
FROM node:20-alpine AS builder

RUN apk add --no-cache libc6-compat
RUN apk update
RUN npm install -g pnpm turbo

WORKDIR /app

# Copy root configurations
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json turbo.json ./

# Copy packages and apps needed for the Admin dashboard
COPY apps/admin ./apps/admin
COPY packages/config ./packages/config
COPY packages/ui ./packages/ui

# Install dependencies for Admin specifically
RUN pnpm install --frozen-lockfile --filter @demo-saas/admin...

# Build the Admin app
RUN pnpm --filter @demo-saas/admin build

# Final Stage
FROM node:20-alpine AS runner
WORKDIR /app
RUN npm install -g pnpm

# Copy built app and dependencies
COPY --from=builder /app ./

EXPOSE 3001
ENV NODE_ENV=production
ENV PORT=3001

# Start the app
CMD ["pnpm", "start", "--filter", "@demo-saas/admin"]
