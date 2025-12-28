# Sunucu Kurtarma Rehberi (Server Recovery Guide)

Bu doküman, sanal sunucu (VM) yeniden başlatıldığında veya servisler durduğunda sistemi tekrar ayağa kaldırmak için gerekli adımları içerir.

## 1. Veritabanlarını Başlatma (Docker)

Tüm altyapı servisleri (PostgreSQL, MongoDB, Redis, Elasticsearch) Docker üzerinde çalışmaktadır. Bunları başlatmak için:

```bash
cd ~/demo-website-saas
sudo docker-compose up -d
```

**Kontrol Et:** `sudo docker ps` komutu ile tüm konteynerlerin "Up" durumunda olduğundan emin olun.

## 2. Uygulama Servislerini Başlatma (PM2)

Marketplace, Admin, API ve Template servislerini PM2 üzerinde başlatmak için:

```bash
cd ~/demo-website-saas
pm2 start ecosystem.config.js
```

**Kontrol Et:** `pm2 status` komutu ile tüm servislerin "online" olduğundan emin olun.

## 3. Web Sunucusunu Yeniden Başlatma (Nginx)

Nginx konfigürasyonunun ve Cloudflare Tunnel yönlendirmelerinin aktif olması için:

```bash
sudo systemctl restart nginx
```

## 4. Cloudflare Tunnel Kontrolü

Eğer dış dünyadan erişim sorunu varsa, cloudflared servisinin çalıştığından emin olun:

```bash
sudo systemctl status cloudflared
# Eğer çalışmıyorsa:
sudo systemctl start cloudflared
```

## 5. Uygulama Loglarını İzleme

Herhangi bir servis hata verirse logları şu komutla takip edebilirsiniz:

```bash
pm2 logs
```

---

*Not: Bu adımları tek seferde çalıştıran `~/demo-website-saas/recover.sh` dosyası oluşturulmuştur.*
