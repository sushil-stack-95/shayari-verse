#!/usr/bin/env bash
set -euo pipefail

echo "1. Installing production dependencies..."
npm ci

echo "2. Generating Prisma client..."
npx prisma generate

echo "3. Pushing MySQL schema & seeding 16 categories + 1,600 shayaris (idempotent)..."
npx prisma db push --skip-generate
npm run db:seed

echo "4. Building Next.js production bundle..."
npm run build

echo "5. Restarting app (PM2)..."
if command -v pm2 >/dev/null 2>&1; then
  pm2 restart vibears || pm2 start npm --name "vibears" -- start
else
  echo "PM2 not found — start manually with: npm run start:prod"
fi

echo "Deployment & migration complete!"
