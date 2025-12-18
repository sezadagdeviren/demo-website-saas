#!/bin/bash
set -e

echo "Starting server setup..."

# 1. Update and basic tools
apt-get update
apt-get install -y curl wget git build-essential ufw fail2ban

# 2. Install Node.js v18
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt-get install -y nodejs

# 3. Install pnpm
npm install -g pnpm

# 4. Install PM2
npm install -g pm2

# 5. Install Docker
if ! command -v docker \u0026\u003e /dev/null; then
    curl -fsSL https://get.docker.com -o get-docker.sh
    sh get-docker.sh
    rm get-docker.sh
fi

# 6. Install Docker Compose
if ! command -v docker-compose \u0026\u003e /dev/null; then
    curl -L \"https://github.com/docker/compose/releases/download/v2.20.2/docker-compose-$(uname -s)-$(uname -m)\" -o /usr/local/bin/docker-compose
    chmod +x /usr/local/bin/docker-compose
fi

# 7. Install Nginx
apt-get install -y nginx

# 8. Install Certbot
apt-get install -y certbot python3-certbot-nginx

# 9. Configure Firewall
ufw allow OpenSSH
ufw allow 'Nginx Full'
echo \"y\" | ufw enable

echo \"Server setup completed!\"
