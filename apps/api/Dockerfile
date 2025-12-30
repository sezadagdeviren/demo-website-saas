FROM node:20-slim

WORKDIR /app

# Install openssl for Prisma and pnpm
RUN apt-get update && apt-get install -y openssl libssl-dev && rm -rf /var/lib/apt/lists/*
RUN npm install -g pnpm@10

# Copy root configurations
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json ./apps/api/
COPY packages/database/package.json ./packages/database/
COPY packages/config/package.json ./packages/config/

# Install dependencies
RUN pnpm install --frozen-lockfile --filter @demo-saas/api...

# Copy source code
COPY . .

# Generate Prisma
RUN cd packages/database && npx prisma generate

# Build the API
RUN pnpm --filter @demo-saas/api build

WORKDIR /app/apps/api

# Standard API port
EXPOSE 4000

# Start the app in production mode
CMD ["pnpm", "start"]
