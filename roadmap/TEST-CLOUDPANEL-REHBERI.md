# CloudPanel Yerel Test Rehberi

Bu rehber, Mac makinenizde (Host) çalışan uygulamaları, UTM üzerindeki Ubuntu (VM) + CloudPanel üzerinden nasıl test edeceğinizi açıklar.

## Mimari Özet
- **VM IP:** `192.168.64.3`
- **Host (Mac) IP:** `192.168.64.1` (UTM varsayılan ağ geçidi)
- **API Port:** `4000`
- **Marketplace Port:** `3006`
- **Admin Port:** `3007`

---

## 1. Adım: Mac (Host) Üzerinde Host Mapping
Mac terminalinizde aşağıdaki komutu çalıştırarak host dosyasını güncelleyin:
`sudo nano /etc/hosts`

Aşağıdaki satırları ekleyin:
```text
192.168.64.3  api.demosaas.local
192.168.64.3  admin.demosaas.local
192.168.64.3  marketplace.demosaas.local
192.168.64.3  *.demosaas.local
```

---

## 2. Adım: CloudPanel Üzerinde Site Oluşturma
CloudPanel panelinize (192.168.64.3:8443) gidin ve her uygulama için bir **"Reverse Proxy"** sitesi oluşturun.

### Site Bilgileri:
1. **Marketplace:**
   - Domain: `marketplace.demosaas.local`
   - Proxy URL: `http://192.168.64.1:3006`
2. **Admin:**
   - Domain: `admin.demosaas.local`
   - Proxy URL: `http://192.168.64.1:3007`
3. **API:**
   - Domain: `api.demosaas.local`
   - Proxy URL: `http://192.168.64.1:4000`

---

## 3. Adım: Nginx Vhost Ayarları (Kritik)
CloudPanel'de oluşturduğunuz sitelerin **"Vhost"** sekmesine gidin ve ayarları şununla güncelleyin (Marketplace örneği):

```nginx
location / {
  proxy_pass http://192.168.64.1:3006; # Uygulamanın Mac'teki IP ve Portu
  proxy_set_header Host $host;
  proxy_set_header X-Real-IP $remote_addr;
  proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
  proxy_set_header X-Forwarded-Proto $scheme;
  
  # WebSocket desteği (Next.js HMR için önemli)
  proxy_http_version 1.1;
  proxy_set_header Upgrade $http_upgrade;
  proxy_set_header Connection "upgrade";
}
```

---

## 4. Adım: Çevresel Değişkenler (.env)
Mac tarafındaki `.env` dosyalarınızda API URL'sini güncelleyin:

**Admin ve Marketplace `.env`:**
```env
NEXT_PUBLIC_API_URL=http://api.demosaas.local
```

**API `.env`:**
CORS ayarlarının (zaten güncelledik) `192.168.64.3` veya domainlere izin verdiğinden emin olun.

---

## 5. Adım: Test Etme
Mac tarayıcınızdan şu adreslere gidin:
- [http://marketplace.demosaas.local](http://marketplace.demosaas.local)
- [http://admin.demosaas.local](http://admin.demosaas.local)
- [http://api.demosaas.local/health](http://api.demosaas.local/health)

> [!TIP]
> Eğer sayfalar yüklenmiyorsa, Mac Güvenlik Duvarı'nın (Firewall) 3006, 3007 ve 4000 portlarına dışarıdan (VM'den) erişime izin verdiğinden emin olun.
