# Dockerfile for API Service in Monorepo
FROM node:20-alpine AS builder

RUN apk add --no-cache libc6-compat
RUN apk update
RUN npm install -g pnpm turbo

WORKDIR /app

# Copy root configurations
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json turbo.json ./

# Copy packages and apps needed for the API
COPY apps/api ./apps/api
COPY packages/config ./packages/config
COPY packages/database ./packages/database

# Install dependencies for API specifically
RUN pnpm install --frozen-lockfile --filter @demo-saas/api...

# Generate Prisma Client
RUN pnpm --filter @demo-saas/database db:generate

# Build the API
RUN NODE_OPTIONS="--max-old-space-size=4096" pnpm --filter @demo-saas/api build

# Final Stage
FROM node:20-alpine AS runner
WORKDIR /app
RUN npm install -g pnpm

# Install production dependencies only if possible, 
# but in monorepos often easier to copy full context or use 'pnpm deploy'
COPY --from=builder /app ./

EXPOSE 4000
ENV NODE_ENV=production
ENV PORT=4000

# Start the API
CMD ["pnpm", "start", "--filter", "@demo-saas/api"]
