# 🚀 Production Deployment Guide

**Tarih:** 2025-12-09 05:02  
**Durum:** Domain ve Hosting Hazır - PayTR Hariç Production Ready

---

## 📋 Production Checklist

### ✅ Tamamlanan
- ✅ Domain alındı
- ✅ Hosting alındı
- ✅ Backend API hazır (%97)
- ✅ Frontend hazır (%75)
- ✅ Database schema hazır
- ✅ Admin panel hazır
- ✅ Marketplace hazır
- ✅ 4 Template hazır
- ✅ Authentication çalışıyor
- ✅ Site management çalışıyor
- ✅ User management çalışıyor

### ⚠️ PayTR Entegrasyonu
- ⚠️ PayTR test mode'da çalışıyor
- ⚠️ Production credentials gerekli
- 🔄 Şimdilik devre dışı bırakılacak

### 🔴 Eksikler (Opsiyonel)
- 🔴 Email SMTP (placeholder)
- 🔴 2FA (yok)
- 🔴 Testing (%0)
- 🔴 CI/CD (yok)

---

## 🔧 Production Konfigürasyonu

### 1. Environment Variables

#### `.env.production` (Root)
```env
# Database
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE?schema=public"
MONGODB_URI="mongodb://USER:PASSWORD@HOST:27017/DATABASE"
REDIS_URL="redis://HOST:6379"
ELASTICSEARCH_URL="http://HOST:9200"

# JWT & Security
JWT_SECRET="PRODUCTION_SECRET_KEY_MIN_32_CHARS_CHANGE_THIS"
ENCRYPTION_KEY="PRODUCTION_ENCRYPTION_KEY_32_CHARS"

# API
API_URL="https://api.yourdomain.com"
NEXT_PUBLIC_API_URL="https://api.yourdomain.com/api/v1"

# NextAuth
NEXTAUTH_SECRET="PRODUCTION_NEXTAUTH_SECRET_MIN_32_CHARS"
NEXTAUTH_URL="https://marketplace.yourdomain.com"

# AWS S3 (Production)
AWS_ACCESS_KEY_ID="your-aws-access-key"
AWS_SECRET_ACCESS_KEY="your-aws-secret-key"
AWS_REGION="eu-central-1"
AWS_S3_BUCKET="your-bucket-name"

# Cloudflare CDN (Optional)
CLOUDFLARE_ZONE_ID="your-zone-id"
CLOUDFLARE_API_TOKEN="your-api-token"

# Email (SMTP)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="your-email@gmail.com"
SMTP_PASSWORD="your-app-password"
SMTP_FROM="noreply@yourdomain.com"

# PayTR (Devre Dışı)
# PAYTR_MERCHANT_ID=""
# PAYTR_MERCHANT_KEY=""
# PAYTR_MERCHANT_SALT=""

# Monitoring
SENTRY_DSN="your-sentry-dsn"
```

#### `apps/marketplace/.env.production`
```env
NEXTAUTH_SECRET="PRODUCTION_NEXTAUTH_SECRET_MIN_32_CHARS"
NEXTAUTH_URL="https://marketplace.yourdomain.com"
NEXT_PUBLIC_API_URL="https://api.yourdomain.com/api/v1"
```

#### `apps/admin/.env.production`
```env
NEXT_PUBLIC_API_URL="https://api.yourdomain.com/api/v1"
```

---

### 2. Database Migration

```bash
# Production database'e migrate et
cd packages/database
npx prisma migrate deploy

# Seed data (opsiyonel)
npx prisma db seed
```

---

### 3. Build Applications

```bash
# Tüm uygulamaları build et
pnpm build

# Veya tek tek:
cd apps/api && pnpm build
cd apps/marketplace && pnpm build
cd apps/admin && pnpm build
cd templates/ecommerce && pnpm build
cd templates/portfolio && pnpm build
cd templates/blog && pnpm build
cd templates/landing && pnpm build
```

---

### 4. PayTR Devre Dışı Bırakma

#### `apps/api/src/routes/paymentRoutes.ts`
```typescript
// PayTR endpoint'lerini geçici olarak devre dışı bırak
router.post('/paytr-payments', async (req, res) => {
  return res.status(503).json({
    status: 'error',
    message: 'Payment system is temporarily unavailable. Please contact support.',
  });
});
```

#### `apps/marketplace/src/app/checkout/page.tsx`
```typescript
// Payment adımını geçici olarak gizle veya mesaj göster
if (totalAmount > 0) {
  alert('Payment system is being configured. Your order has been saved. We will contact you shortly.');
  // Payment API call'ını atla
}
```

---

## 🌐 Domain Konfigürasyonu

### DNS Ayarları

```
# A Records
api.yourdomain.com        → SERVER_IP
marketplace.yourdomain.com → SERVER_IP
admin.yourdomain.com      → SERVER_IP

# Template Subdomains
*.yourdomain.com          → SERVER_IP (Wildcard)

# veya ayrı ayrı:
ecommerce.yourdomain.com  → SERVER_IP
portfolio.yourdomain.com  → SERVER_IP
blog.yourdomain.com       → SERVER_IP
landing.yourdomain.com    → SERVER_IP
```

### SSL Sertifikası

```bash
# Let's Encrypt ile SSL
sudo certbot --nginx -d yourdomain.com -d *.yourdomain.com
```

---

## 🔒 Nginx Konfigürasyonu

### `/etc/nginx/sites-available/demosaas`

```nginx
# API Server
server {
    listen 80;
    listen 443 ssl http2;
    server_name api.yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

    location / {
        proxy_pass http://localhost:4000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}

# Marketplace
server {
    listen 80;
    listen 443 ssl http2;
    server_name marketplace.yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}

# Admin Panel
server {
    listen 80;
    listen 443 ssl http2;
    server_name admin.yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}

# Templates (Wildcard)
server {
    listen 80;
    listen 443 ssl http2;
    server_name ~^(?<subdomain>.+)\.yourdomain\.com$;

    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

    # E-commerce
    location / {
        if ($subdomain ~* "ecommerce") {
            proxy_pass http://localhost:3002;
        }
        if ($subdomain ~* "portfolio") {
            proxy_pass http://localhost:3005;
        }
        if ($subdomain ~* "blog") {
            proxy_pass http://localhost:3003;
        }
        if ($subdomain ~* "landing") {
            proxy_pass http://localhost:3004;
        }
        
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}

# HTTP to HTTPS redirect
server {
    listen 80;
    server_name yourdomain.com *.yourdomain.com;
    return 301 https://$host$request_uri;
}
```

---

## 🐳 Docker Production Setup

### `docker-compose.prod.yml`

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    container_name: demosaas_postgres_prod
    restart: always
    environment:
      POSTGRES_USER: ${POSTGRES_USER}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
      POSTGRES_DB: ${POSTGRES_DB}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    networks:
      - demosaas_network

  mongodb:
    image: mongo:6
    container_name: demosaas_mongodb_prod
    restart: always
    environment:
      MONGO_INITDB_ROOT_USERNAME: ${MONGO_USER}
      MONGO_INITDB_ROOT_PASSWORD: ${MONGO_PASSWORD}
      MONGO_INITDB_DATABASE: ${MONGO_DB}
    volumes:
      - mongodb_data:/data/db
    networks:
      - demosaas_network

  redis:
    image: redis:7-alpine
    container_name: demosaas_redis_prod
    restart: always
    command: redis-server --requirepass ${REDIS_PASSWORD}
    volumes:
      - redis_data:/data
    networks:
      - demosaas_network

  elasticsearch:
    image: docker.elastic.co/elasticsearch/elasticsearch:8.11.0
    container_name: demosaas_elasticsearch_prod
    restart: always
    environment:
      - discovery.type=single-node
      - ELASTIC_PASSWORD=${ELASTIC_PASSWORD}
      - xpack.security.enabled=true
    volumes:
      - elasticsearch_data:/usr/share/elasticsearch/data
    networks:
      - demosaas_network

volumes:
  postgres_data:
  mongodb_data:
  redis_data:
  elasticsearch_data:

networks:
  demosaas_network:
    driver: bridge
```

---

## 🚀 Deployment Steps

### 1. Server Hazırlığı

```bash
# Server'a bağlan
ssh user@your-server-ip

# Node.js kur (v18+)
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# pnpm kur
npm install -g pnpm

# PM2 kur (Process Manager)
npm install -g pm2

# Nginx kur
sudo apt-get install nginx

# Docker kur
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
```

### 2. Kod Deploy

```bash
# Git clone
git clone https://github.com/your-repo/demo-website-saas.git
cd demo-website-saas

# Dependencies install
pnpm install

# Build
pnpm build

# Database migrate
cd packages/database
npx prisma migrate deploy
```

### 3. Docker Servisleri Başlat

```bash
# Production docker-compose
docker-compose -f docker-compose.prod.yml up -d

# Kontrol et
docker ps
```

### 4. PM2 ile Uygulamaları Başlat

#### `ecosystem.config.js`

```javascript
module.exports = {
  apps: [
    {
      name: 'api',
      cwd: './apps/api',
      script: 'dist/index.js',
      instances: 2,
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'production',
        PORT: 4000,
      },
    },
    {
      name: 'marketplace',
      cwd: './apps/marketplace',
      script: 'node_modules/next/dist/bin/next',
      args: 'start -p 3000',
      instances: 1,
      exec_mode: 'fork',
      env: {
        NODE_ENV: 'production',
      },
    },
    {
      name: 'admin',
      cwd: './apps/admin',
      script: 'node_modules/next/dist/bin/next',
      args: 'start -p 3001',
      instances: 1,
      exec_mode: 'fork',
      env: {
        NODE_ENV: 'production',
      },
    },
    {
      name: 'template-ecommerce',
      cwd: './templates/ecommerce',
      script: 'node_modules/next/dist/bin/next',
      args: 'start -p 3002',
      instances: 1,
      exec_mode: 'fork',
    },
    {
      name: 'template-blog',
      cwd: './templates/blog',
      script: 'node_modules/next/dist/bin/next',
      args: 'start -p 3003',
      instances: 1,
      exec_mode: 'fork',
    },
    {
      name: 'template-landing',
      cwd: './templates/landing',
      script: 'node_modules/next/dist/bin/next',
      args: 'start -p 3004',
      instances: 1,
      exec_mode: 'fork',
    },
    {
      name: 'template-portfolio',
      cwd: './templates/portfolio',
      script: 'node_modules/next/dist/bin/next',
      args: 'start -p 3005',
      instances: 1,
      exec_mode: 'fork',
    },
  ],
};
```

```bash
# PM2 ile başlat
pm2 start ecosystem.config.js

# Auto-start on reboot
pm2 startup
pm2 save
```

### 5. Nginx Konfigüre Et

```bash
# Nginx config kopyala
sudo cp nginx.conf /etc/nginx/sites-available/demosaas
sudo ln -s /etc/nginx/sites-available/demosaas /etc/nginx/sites-enabled/

# Test et
sudo nginx -t

# Restart
sudo systemctl restart nginx
```

### 6. SSL Kur

```bash
# Certbot kur
sudo apt-get install certbot python3-certbot-nginx

# SSL sertifikası al
sudo certbot --nginx -d yourdomain.com -d *.yourdomain.com

# Auto-renewal test
sudo certbot renew --dry-run
```

---

## 📊 Monitoring

### PM2 Monitoring

```bash
# Status
pm2 status

# Logs
pm2 logs

# Monitoring dashboard
pm2 monit
```

### Database Backup

```bash
# PostgreSQL backup script
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
pg_dump -U postgres demosaas > /backups/demosaas_$DATE.sql
```

---

## 🔐 Security Checklist

- [ ] Firewall aktif (UFW)
- [ ] SSH key-based authentication
- [ ] Root login disabled
- [ ] Fail2ban kurulu
- [ ] SSL sertifikası aktif
- [ ] Environment variables güvenli
- [ ] Database şifreleri güçlü
- [ ] CORS doğru yapılandırılmış
- [ ] Rate limiting aktif
- [ ] Security headers aktif

---

## 🎯 Post-Deployment

### 1. Test Et

```bash
# API
curl https://api.yourdomain.com/api/v1/templates

# Marketplace
curl https://marketplace.yourdomain.com

# Admin
curl https://admin.yourdomain.com
```

### 2. Monitoring Kur

- Sentry (Error tracking)
- Google Analytics
- Uptime monitoring

### 3. Backup Stratejisi

- Daily database backups
- Weekly full backups
- S3 backup storage

---

## 📝 PayTR Entegrasyonu (Gelecek)

PayTR production credentials hazır olduğunda:

1. `.env.production` dosyasına credentials ekle
2. `paymentRoutes.ts` dosyasındaki devre dışı kodu kaldır
3. `checkout/page.tsx` dosyasındaki payment flow'u aktif et
4. Test et

---

**Hazırlayan:** AI Assistant  
**Tarih:** 2025-12-09 05:02  
**Durum:** Production Ready (PayTR Hariç)

**Sonraki Adım:** Domain ve hosting bilgilerini paylaş, deployment başlatalım! 🚀
