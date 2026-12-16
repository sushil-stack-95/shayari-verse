#!/usr/bin/env bash
set -euo pipefail

# One-time Ubuntu 24.04 / 22.04 setup for Hetzner VPS (2.29.187.137)
# Run as root inside the project folder (/var/www/vibears)

echo "=== 1. Updating system & installing Nginx, MySQL, Certbot ==="
apt-get update -y
apt-get install -y curl git nginx mysql-server certbot python3-certbot-nginx

echo "=== 2. Installing Node.js 22 LTS & PM2 ==="
if ! command -v node >/dev/null 2>&1; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
  apt-get install -y nodejs
fi
npm install -g pm2

echo "=== 3. Creating MySQL database & user ==="
DB_PASS="${DB_PASS:-VibearsStrongPass2026}"
mysql -e "CREATE DATABASE IF NOT EXISTS vibears CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
mysql -e "CREATE USER IF NOT EXISTS 'vibears_user'@'localhost' IDENTIFIED BY '${DB_PASS}';"
mysql -e "GRANT ALL PRIVILEGES ON vibears.* TO 'vibears_user'@'localhost'; FLUSH PRIVILEGES;"

echo "=== 4. Configuring .env if missing ==="
if [ ! -f .env ]; then
  cat <<EOF > .env
DATABASE_URL="mysql://vibears_user:${DB_PASS}@127.0.0.1:3306/vibears"
NEXT_PUBLIC_SITE_URL="https://shayari.vibears.in"
NEXT_PUBLIC_SPICY_URL="https://spicyshayari.vibears.in"
OPENROUTER_API_KEY=""
OPENROUTER_MODEL="google/gemini-3.8-flash"
AUTH_SECRET="$(openssl rand -hex 24)"
CRON_SECRET="$(openssl rand -hex 24)"
ADMIN_EMAIL="admin@vibears.in"
ADMIN_PASSWORD="change-me-strong-password"
EOF
  echo "Created .env — update OPENROUTER_API_KEY and ADMIN_PASSWORD when ready!"
fi

echo "=== 5. Installing dependencies, migrating DB & building app ==="
npm install
npx prisma generate
npx prisma db push --skip-generate
npm run db:seed
npm run build

echo "=== 6. Starting Next.js with PM2 on port 3005 ==="
pm2 delete vibears || true
pm2 start npm --name "vibears" -- run start
pm2 save
pm2 startup systemd -u root --hp /root || true

echo "=== 7. Configuring Nginx (without touching existing sites) ==="
cp nginx/vibears.conf /etc/nginx/sites-available/vibears
ln -sf /etc/nginx/sites-available/vibears /etc/nginx/sites-enabled/vibears
nginx -t && systemctl reload nginx

echo "=== 8. Optional: Run Certbot once DNS A records point to 2.29.187.137 ==="
echo "certbot --nginx -d shayari.vibears.in -d spicyshayari.vibears.in"
