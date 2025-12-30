FROM node:20-slim AS builder

WORKDIR /app

# Install openssl for Prisma and pnpm
RUN apt-get update && apt-get install -y openssl libssl-dev && rm -rf /var/lib/apt/lists/*
RUN npm install -g pnpm@10

# Copy EVERYTHING (Monorepo safe)
COPY . .

# Install dependencies
RUN pnpm install --frozen-lockfile --filter temp-next-app...

# Generate Prisma (from the shared database package)
RUN cd packages/database && npx prisma generate

# Generate Prisma (from the template's own prisma schema)
RUN cd templates/simple-site && npx prisma generate

# Build the app
RUN NEXT_BUILD=true pnpm --filter temp-next-app build

# Final Stage
FROM node:20-slim AS runner
WORKDIR /app
RUN apt-get update && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*
RUN npm install -g pnpm@10

COPY --from=builder /app ./

EXPOSE 3000
ENV NODE_ENV=production
ENV PORT=3000

WORKDIR /app/templates/simple-site
CMD ["pnpm", "start"]
