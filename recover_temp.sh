#!/bin/bash
echo '--- Sunucu Kurtarma İşlemi Başlatılıyor ---'

# Veritabanlarını Başlat (Docker)
echo '123456' | sudo -S docker-compose -f /home/seza/demo-website-saas/docker-compose.yml up -d

# Uygulamaları Başlat (PM2)
pm2 start /home/seza/demo-website-saas/ecosystem.config.js

# Web Sunucusunu Yeniden Başlat (Nginx)
echo '123456' | sudo -S systemctl restart nginx

# Tunnel Kontrolü
echo '123456' | sudo -S systemctl start cloudflared

echo '--- Tüm servisler ayağa kaldırıldı ---'
pm2 status
