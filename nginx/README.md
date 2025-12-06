# 🌐 Nginx Subdomain Sistemi - Hızlı Başlangıç

## 🎯 Ne Yapacağız?

Local development ortamında şu URL'lere erişebilir hale geleceksiniz:

**Ana Uygulamalar:**
- `http://demosaas.local` → Ana marketplace
- `http://admin.demosaas.local` → Admin paneli
- `http://api.demosaas.local` → API endpoint

**Demo Siteler:**
- `http://my-portfolio.demosaas.local` → Portfolio sitesi
- `http://my-blog.demosaas.local` → Blog sitesi
- `http://my-store.demosaas.local` → E-commerce sitesi
- `http://my-landing.demosaas.local` → Landing page

## ⚡ Hızlı Kurulum (Otomatik)

```bash
cd /Users/seza/Desktop/demo-website-saas/nginx
./setup.sh
```

Bu script:
✅ Nginx konfigürasyonunu kopyalar
✅ `/etc/hosts` dosyasını günceller
✅ Konfigürasyonu test eder
✅ Nginx'i başlatır

## 📋 Manuel Kurulum

Eğer otomatik kurulumda sorun yaşarsanız, adım adım:

### 1. Hosts Dosyası
```bash
sudo nano /etc/hosts
```

Ekle:
```
127.0.0.1 demosaas.local
127.0.0.1 admin.demosaas.local
127.0.0.1 api.demosaas.local
127.0.0.1 my-portfolio.demosaas.local
127.0.0.1 my-blog.demosaas.local
```

### 2. Nginx Config
```bash
sudo cp demosaas.conf /opt/homebrew/etc/nginx/servers/
sudo nginx -t
sudo brew services restart nginx
```

### 3. Template Server Başlat
```bash
# Yeni terminal
cd /Users/seza/Desktop/demo-website-saas
pnpm --filter @demo-saas/template-portfolio dev --port 3005
```

## 🧪 Test

```bash
# API health check
curl http://api.demosaas.local/health

# Ana sayfa
open http://demosaas.local

# Portfolio sitesi
open http://my-portfolio.demosaas.local
```

## 🔧 Nginx Komutları

```bash
# Başlat
sudo brew services start nginx

# Durdur
sudo brew services stop nginx

# Yeniden Başlat
sudo brew services restart nginx

# Durum
sudo brew services list | grep nginx

# Konfigürasyon test
sudo nginx -t

# Log izle
tail -f /opt/homebrew/var/log/nginx/error.log
```

## 📊 Sistem Mimarisi

```
Browser Request
    ↓
http://my-portfolio.demosaas.local
    ↓
Nginx (Port 80)
    ↓
[Subdomain routing logic]
    ↓
Template Portfolio Server (Port 3005)
    ↓
Response
```

## 🐛 Sorun Giderme

### Port 80 kullanımda
```bash
# Apache'yi durdur
sudo brew services stop httpd

# Port kullanımını kontrol et
sudo lsof -i :80
```

### Subdomain çalışmıyor
```bash
# DNS cache temizle
sudo dscacheutil -flushcache
sudo killall -HUP mDNSResponder

# Hosts dosyasını kontrol et
cat /etc/hosts | grep demosaas
```

### Template server hatası
```bash
# Template server'ı manuel başlat
cd /Users/seza/Desktop/demo-website-saas
pnpm --filter @demo-saas/template-portfolio dev --port 3005
```

## 📝 Dosya Yapısı

```
/Users/seza/Desktop/demo-website-saas/nginx/
├── setup.sh           # Otomatik kurulum script
├── demosaas.conf      # Nginx konfigürasyonu
├── SETUP.md           # Detaylı kurulum rehberi
└── README.md          # Bu dosya
```

## 🎓 Nasıl Çalışıyor?

1. **Nginx** port 80'de dinler
2. Gelen request'in **hostname**'ini kontrol eder
3. Subdomain'e göre doğru **upstream**'e yönlendirir
4. Özel headerlar ekler (`X-Site-Slug`)
5. Template server isteği işler ve cevap döner

## 🚀 Production'a Geçiş

Production'da:
- DNS kayıtları gerçek subdomain'leri işaret eder
- Nginx veya Load Balancer routing yapar
- SSL sertifikaları (Let's Encrypt/Certbot)
- Cache layer (Redis/Varnish)

## 📚 Ek Kaynaklar

- [Nginx Docs](https://nginx.org/en/docs/)
- [SETUP.md](./SETUP.md) - Detaylı rehber
- [demosaas.conf](./demosaas.conf) - Konfigürasyon dosyası
