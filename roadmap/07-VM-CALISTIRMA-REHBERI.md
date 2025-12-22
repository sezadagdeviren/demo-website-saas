# 🚀 Sanal Sunucu (VM) Çalıştırma Rehberi

Bu doküman, projeyi sanal makinenizde (`192.168.64.3`) nasıl kuracağınızı ve ayağa kaldıracağınızı adım adım açıklamaktadır.

## 1. SSH Bağlantısı
VM'e bağlanmak için terminalinizden şu komutu kullanın:
```bash
ssh seza@192.168.64.3
```
*Şifre: 123456*

## 2. Hazırlık ve Bağımlılıklar
Sunucuda Node.js, pnpm ve Docker'ın kurulu olduğundan emin olun.
```bash
node -v # >= 18.0.0 olmalı
pnpm -v
docker -v
```

Proje dizinine gidin:
```bash
cd ~/demo-website-saas
```

Bağımlılıkları yükleyin:
```bash
pnpm install
```

## 3. Veritabanlarını Başlatma (Docker)
PostgreSQL, MongoDB ve Redis servislerini başlatın:
```bash
docker-compose up -d
```
Servislerin durumunu kontrol edin:
```bash
docker ps
```

## 4. Veritabanı Migration ve Seed
Prisma modellerini veritabanına uygulayın ve başlangıç verilerini yükleyin:
```bash
# Migration
pnpm db:migrate

# Başlangıç Verileri (Opsiyonel)
pnpm db:seed
```

## 5. Projeyi Derleme (Build)
Tüm uygulamaları ve paketleri derleyin:
```bash
pnpm build
```

## 6. Uygulamaları Ayağa Kaldırma (PM2)
Uygulamaları arka planda çalıştırmak için PM2 kullanılması önerilir.

### API Sunucusu (Port 3000)
```bash
cd apps/api
pm2 start dist/index.js --name "demosaas-api"
```

### Marketplace (Port 3006)
```bash
cd ../marketplace
pm2 start pnpm --name "demosaas-marketplace" -- start
```

### Admin Paneli (Port 3007)
```bash
cd ../admin
pm2 start pnpm --name "demosaas-admin" -- start
```

## 7. Durum Kontrolü
PM2 ile çalışan tüm süreçleri görün:
```bash
pm2 list
```

Logları izlemek için:
```bash
pm2 logs
```

## 8. Port Bilgileri
- **Marketplace:** `http://192.168.64.3:3006`
- **Admin Panel:** `http://192.168.64.3:3007`
- **Backend API:** `http://192.168.64.3:3000`
- **Postgres:** `5434`
- **MongoDB:** `27017`
- **Redis:** `6379`
