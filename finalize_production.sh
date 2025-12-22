#!/bin/bash
set -e

# Use current directory
PROJECT_DIR=$(pwd)
echo "Project directory: $PROJECT_DIR"
cd "$PROJECT_DIR"

echo "Creating .env files..."
API_FULL_URL="https://api.digitalcrossmarketing.com"
APP_FULL_URL="https://digitalcrossmarketing.com"
API_PATH_URL="https://api.digitalcrossmarketing.com/api/v1"

cat > .env.production <<ENVEOF
NODE_ENV=production
PORT=4000
API_URL=$API_FULL_URL
APP_URL=$APP_FULL_URL
DATABASE_URL=postgresql://postgres:BA0hNJKsWRSzJxuHiVWgKQ%3D%3D@localhost:5432/demo_saas
MONGODB_URI=mongodb://root:QV2EcRwbJRg0ednEeS7SrQ%3D%3D@localhost:27017/demo_saas_content?authSource=admin
REDIS_URL=redis://:xGjjMT6ATavHl2cFwHW81A%3D%3D@localhost:6379
JWT_SECRET=rAA+e1YSuarBny3Z+fXud9wYX/VWUnNxes1kiqFU2BE=
JWT_EXPIRATION=1d
COOKIE_SECRET=I5cMglbX2igua426z2XHDG53kuqcPb3FrKUBmrWAXGk=
NEXTAUTH_SECRET=q33xI+6tM1c/mhjWVqu8xgy2SkB33P/sebtmpyl80mw=
NEXTAUTH_URL=$APP_FULL_URL
NEXT_PUBLIC_API_URL=$API_PATH_URL
ENVEOF

cp .env.production apps/api/.env.production
cp .env.production apps/marketplace/.env.production
cp .env.production apps/admin/.env.production
cp .env.production templates/blog/.env.production
cp .env.production templates/e-commerce/.env.production
cp .env.production templates/landing/.env.production
cp .env.production templates/portfolio/.env.production

echo "Prisma Generate..."
cd packages/database
npx prisma generate
cd ../..

echo "Building project..."
export NODE_ENV=production
pnpm build

echo "Running database migrations..."
cd packages/database
npx prisma migrate deploy
cd ../..

echo "Starting applications with PM2..."
pm2 delete all || true
pm2 start ecosystem.config.js
pm2 save

echo "Setup completed!"
