# 🚀 Local Subdomain Kurulum Rehberi (Nginx)

Bu rehber, local development ortamında subdomain routing sistemini kurmak için gerekli adımları içerir.

## 📋 Gereksinimler

- ✅ Nginx (zaten kurulu)
- ✅ Running development servers (pnpm dev)
- ⚠️ Template portfolio server (port 3005'te çalışmalı)

## 🔧 Kurulum Adımları

### 1. Hosts Dosyasını Düzenle

`/etc/hosts` dosyasına şu satırları ekle:

```bash
sudo nano /etc/hosts
```

Dosyanın sonuna ekle:
```
127.0.0.1 demosaas.local
127.0.0.1 admin.demosaas.local
127.0.0.1 api.demosaas.local
127.0.0.1 my-portfolio.demosaas.local
127.0.0.1 my-blog.demosaas.local
```

Kaydet ve çık (Ctrl+O, Enter, Ctrl+X)

### 2. Nginx Konfigürasyonunu Kopyala

```bash
# Nginx servers klasörünü kontrol et
ls -la /opt/homebrew/etc/nginx/servers/

# Eğer klasör yoksa oluştur
sudo mkdir -p /opt/homebrew/etc/nginx/servers/

# Konfigürasyon dosyasını kopyala
sudo cp /Users/seza/Desktop/demo-website-saas/nginx/demosaas.conf /opt/homebrew/etc/nginx/servers/

# İzinleri kontrol et
sudo chmod 644 /opt/homebrew/etc/nginx/servers/demosaas.conf
```

### 3. Ana Nginx Konfigürasyonunu Kontrol Et

```bash
# nginx.conf dosyasını aç
nano /opt/homebrew/etc/nginx/nginx.conf
```

`http {}` bloğu içinde şu satırın olduğundan emin ol:
```nginx
include servers/*;
```

### 4. Nginx Konfigürasyonunu Test Et

```bash
# Syntax kontrolü
sudo nginx -t
```

✅ Başarılı mesajı görmelisin: `test is successful`

### 5. Template Portfolio Server'ı Başlat

Yeni bir terminalden:

```bash
cd /Users/seza/Desktop/demo-website-saas
pnpm --filter @demo-saas/template-portfolio dev --port 3005
```

### 6. Nginx'i Başlat/Yeniden Başlat

```bash
# Eğer çalışıyorsa yeniden başlat
sudo brew services restart nginx

# Veya ilk kez başlatıyorsan
sudo brew services start nginx

# Durumu kontrol et
sudo brew services list | grep nginx
```

### 7. Port Çakışmalarını Kontrol Et

```bash
# Port 80'in kullanımda olup olmadığını kontrol et
sudo lsof -i :80

# Eğer başka bir şey varsa (örn. Apache), durdur:
# sudo brew services stop httpd
```

## 🧪 Test Et

Tarayıcında şu URL'leri aç:

1. **Ana Sayfa**: http://demosaas.local
2. **Admin Panel**: http://admin.demosaas.local
3. **API**: http://api.demosaas.local/health
4. **Site 1 (Portfolio)**: http://my-portfolio.demosaas.local
5. **Site 2 (Blog)**: http://my-blog.demosaas.local

## 📊 Mevcut Siteler

Veritabanında şu siteler mevcut:
- `my-portfolio` → Portfolio template
- `my-blog` → Blog template

## 🔍 Sorun Giderme

### Nginx başlamıyor:
```bash
# Log'ları kontrol et
tail -f /opt/homebrew/var/log/nginx/error.log

# Çalışan process'leri kontrol et
ps aux | grep nginx
```

### Port 80 kullanımda:
```bash
# Port 80'i kullanan process'i bul
sudo lsof -i :80

# Örnek: Apache kapatma
sudo brew services stop httpd
```

### Subdomain çalışmıyor:
```bash
# DNS cache'i temizle (macOS)
sudo dscacheutil -flushcache
sudo killall -HUP mDNSResponder

# Hosts dosyasını doğrula
cat /etc/hosts | grep demosaas
```

### Template server çalışmıyor:
```bash
# Template portfolio'yu başlat
cd /Users/seza/Desktop/demo-website-saas
pnpm --filter @demo-saas/template-portfolio dev --port 3005
```

## 🎯 Sonraki Adımlar

1. **Dinamik Routing**: Backend'den site bilgisini çekerek otomatik template routing
2. **Database Integration**: Nginx'te Lua kullanarak veritabanından site bilgisi çekme
3. **Production**: Vercel/Netlify subdomain routing veya Nginx ile production kurulum

## 📝 Notlar

- `.local` TLD kullanıyoruz çünkü production'da `.com` kullanacağız
- Her yeni site için hosts dosyasına ekleme yapmak gerekiyor (geliştirme aşamasında)
- Production'da DNS kayıtları otomatik olacak

## ✅ Kontrol Listesi

- [ ] Hosts dosyası güncellendi
- [ ] Nginx konfigürasyonu kopyalandı
- [ ] nginx -t testi başarılı
- [ ] Template portfolio server çalışıyor (port 3005)
- [ ] Nginx başlatıldı/yeniden başlatıldı
- [ ] Ana sayfa erişilebilir (http://demosaas.local)
- [ ] Subdomain'ler çalışıyor
