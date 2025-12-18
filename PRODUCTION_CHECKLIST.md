# ✅ Production Hazırlık Checklist

**Domain:** ✅ Alındı  
**Hosting:** ✅ Alındı  
**PayTR:** ⚠️ Geçici devre dışı

---

## 🚀 Hızlı Başlangıç

### 1. Environment Variables Hazırla

```bash
# Güvenli secret'lar oluştur
openssl rand -base64 32  # JWT_SECRET için
openssl rand -base64 32  # ENCRYPTION_KEY için
openssl rand -base64 32  # NEXTAUTH_SECRET için
```

### 2. Domain Bilgileri

**Gerekli DNS Kayıtları:**
```
A Record: api.yourdomain.com        → SERVER_IP
A Record: marketplace.yourdomain.com → SERVER_IP
A Record: admin.yourdomain.com      → SERVER_IP
A Record: *.yourdomain.com          → SERVER_IP (Wildcard)
```

### 3. Hosting Bilgileri

**Gereksinimler:**
- Node.js 18+
- PostgreSQL 15
- MongoDB 6
- Redis 7
- Nginx
- 4GB+ RAM
- 50GB+ Disk

---

## 📋 Deployment Adımları

### Adım 1: Server Hazırlığı (10 dk)
```bash
# SSH ile bağlan
ssh user@your-server-ip

# Gerekli paketleri kur
sudo apt update
sudo apt install -y nodejs npm nginx postgresql mongodb redis
npm install -g pnpm pm2
```

### Adım 2: Kod Deploy (5 dk)
```bash
# Repo clone
git clone your-repo
cd demo-website-saas

# Install & Build
pnpm install
pnpm build
```

### Adım 3: Database Setup (5 dk)
```bash
# PostgreSQL
createdb demosaas
cd packages/database
npx prisma migrate deploy

# MongoDB
# Docker ile veya manuel kurulum
```

### Adım 4: Uygulamaları Başlat (5 dk)
```bash
# PM2 ile
pm2 start ecosystem.config.js
pm2 save
```

### Adım 5: Nginx & SSL (10 dk)
```bash
# Nginx config
sudo cp nginx.conf /etc/nginx/sites-available/demosaas
sudo ln -s /etc/nginx/sites-available/demosaas /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx

# SSL
sudo certbot --nginx -d yourdomain.com -d *.yourdomain.com
```

---

## ⚠️ PayTR Geçici Devre Dışı

### Değişiklik 1: API Route

**Dosya:** `apps/api/src/routes/paymentRoutes.ts`

```typescript
// PayTR endpoint'ini geçici olarak devre dışı bırak
router.post('/paytr-payments', async (req, res) => {
  return res.status(503).json({
    status: 'error',
    message: 'Ödeme sistemi yapılandırılıyor. Lütfen daha sonra tekrar deneyin.',
  });
});
```

### Değişiklik 2: Checkout Page

**Dosya:** `apps/marketplace/src/app/checkout/page.tsx`

```typescript
// Payment adımında (satır 204-218):
const totalAmount = calculateTotal();
if (totalAmount > 0) {
  // PayTR yerine geçici mesaj
  alert('Ödeme sistemi yapılandırılıyor. Siparişiniz kaydedildi. En kısa sürede sizinle iletişime geçeceğiz.');
  
  // Payment API call'ını atla
  // const paymentRes = await api.payments.paytr.create(...);
}
```

---

## 🔒 Güvenlik Kontrolleri

```bash
# Firewall
sudo ufw allow 22
sudo ufw allow 80
sudo ufw allow 443
sudo ufw enable

# Fail2ban
sudo apt install fail2ban
sudo systemctl enable fail2ban

# SSH key-only
sudo nano /etc/ssh/sshd_config
# PasswordAuthentication no
# PermitRootLogin no
```

---

## 📊 Monitoring

```bash
# PM2 status
pm2 status
pm2 logs

# Nginx logs
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log

# Database
docker logs demosaas_postgres_prod
docker logs demosaas_mongodb_prod
```

---

## 🎯 Test Checklist

- [ ] https://api.yourdomain.com/api/v1/templates → 200 OK
- [ ] https://marketplace.yourdomain.com → Marketplace açılıyor
- [ ] https://admin.yourdomain.com → Admin panel açılıyor
- [ ] Login çalışıyor
- [ ] Template'ler görünüyor
- [ ] Site oluşturma çalışıyor (payment hariç)
- [ ] Admin dashboard çalışıyor
- [ ] SSL sertifikası aktif (yeşil kilit)

---

## 📞 Sonraki Adımlar

1. **Domain ve Hosting Bilgilerini Paylaş:**
   - Domain adı
   - Server IP
   - SSH credentials
   - Database credentials

2. **PayTR Production Credentials (Gelecek):**
   - Merchant ID
   - Merchant Key
   - Merchant Salt

3. **Email SMTP (Opsiyonel):**
   - SMTP host
   - SMTP credentials

---

## 💡 Hızlı Komutlar

```bash
# Uygulamaları yeniden başlat
pm2 restart all

# Logları izle
pm2 logs --lines 100

# Nginx yeniden yükle
sudo systemctl reload nginx

# SSL yenile
sudo certbot renew

# Database backup
pg_dump demosaas > backup.sql
```

---

**Hazırlayan:** AI Assistant  
**Tarih:** 2025-12-09 05:02  
**Tahmini Süre:** 35-45 dakika  
**Durum:** Deployment Hazır! 🚀

**Şimdi domain ve hosting bilgilerini paylaş, başlayalım!**
