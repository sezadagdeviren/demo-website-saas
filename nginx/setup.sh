#!/bin/bash

# 🚀 Nginx Subdomain Setup Script
# Bu script local development için Nginx subdomain routing'i kurar

set -e

echo "🚀 DemoSaaS - Nginx Subdomain Setup"
echo "===================================="
echo ""

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if nginx is installed
echo "📦 Nginx kontrolü..."
if ! command -v nginx &> /dev/null; then
    echo -e "${RED}❌ Nginx bulunamadı!${NC}"
    echo "Kurulum: brew install nginx"
    exit 1
fi
echo -e "${GREEN}✅ Nginx kurulu${NC}"

# Check nginx config dir
NGINX_DIR="/opt/homebrew/etc/nginx"
SERVERS_DIR="$NGINX_DIR/servers"

if [ ! -d "$SERVERS_DIR" ]; then
    echo "📁 Servers klasörü oluşturuluyor..."
    sudo mkdir -p "$SERVERS_DIR"
fi

# Copy nginx config
echo "📋 Nginx konfigürasyonu kopyalanıyor..."
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
sudo cp "$SCRIPT_DIR/demosaas.conf" "$SERVERS_DIR/"
sudo chmod 644 "$SERVERS_DIR/demosaas.conf"
echo -e "${GREEN}✅ Konfigürasyon kopyalandı${NC}"

# Update hosts file
echo ""
echo "🌐 /etc/hosts dosyası güncelleniyor..."
HOSTS_FILE="/etc/hosts"

# All required subdomains
SUBDOMAINS=(
  "demosaas.local"
  "admin.demosaas.local"
  "api.demosaas.local"
  "my-portfolio.demosaas.local"
  "my-blog.demosaas.local"
  "my-store.demosaas.local"
  "my-landing.demosaas.local"
)

# Check if entries already exist
if grep -q "demosaas.local" "$HOSTS_FILE"; then
    echo -e "${YELLOW}⚠️  Bazı hosts kayıtları mevcut, güncellemeler kontrol ediliyor...${NC}"
    
    # Add missing entries
    ADDED=0
    for subdomain in "${SUBDOMAINS[@]}"; do
        if ! grep -q "$subdomain" "$HOSTS_FILE"; then
            echo "127.0.0.1 $subdomain" | sudo tee -a "$HOSTS_FILE" > /dev/null
            echo "  ✅ Eklendi: $subdomain"
            ADDED=$((ADDED + 1))
        fi
    done
    
    if [ $ADDED -eq 0 ]; then
        echo -e "${GREEN}✅ Tüm subdomain'ler zaten mevcut${NC}"
    else
        echo -e "${GREEN}✅ $ADDED yeni subdomain eklendi${NC}"
    fi
else
    echo "Hosts dosyasına tüm kayıtlar ekleniyor..."
    sudo tee -a "$HOSTS_FILE" > /dev/null <<EOF

# DemoSaaS Local Development
127.0.0.1 demosaas.local
127.0.0.1 admin.demosaas.local
127.0.0.1 api.demosaas.local
127.0.0.1 my-portfolio.demosaas.local
127.0.0.1 my-blog.demosaas.local
127.0.0.1 my-store.demosaas.local
127.0.0.1 my-landing.demosaas.local
EOF
    echo -e "${GREEN}✅ Hosts dosyası güncellendi${NC}"
fi

# Check nginx.conf includes servers
echo ""
echo "🔍 Nginx ana konfigürasyonu kontrol ediliyor..."
NGINX_CONF="$NGINX_DIR/nginx.conf"

if ! grep -q "include servers/\*;" "$NGINX_CONF"; then
    echo -e "${YELLOW}⚠️  nginx.conf dosyasına 'include servers/*;' satırı eklenmeli${NC}"
    echo "Bu satırı http {} bloğuna manuel olarak ekleyin:"
    echo "  include servers/*;"
else
    echo -e "${GREEN}✅ nginx.conf doğru yapılandırılmış${NC}"
fi

# Test nginx config
echo ""
echo "🧪 Nginx konfigürasyonu test ediliyor..."
if sudo nginx -t 2>&1 | grep -q "successful"; then
    echo -e "${GREEN}✅ Nginx konfigürasyonu geçerli${NC}"
else
    echo -e "${RED}❌ Nginx konfigürasyon hatası!${NC}"
    sudo nginx -t
    exit 1
fi

# Check if port 80 is available
echo ""
echo "🔍 Port 80 kontrolü..."
if sudo lsof -i :80 &> /dev/null; then
    echo -e "${YELLOW}⚠️  Port 80 zaten kullanımda:${NC}"
    sudo lsof -i :80
    echo ""
    echo "Çözüm:"
    echo "  - Apache çalışıyorsa: sudo brew services stop httpd"
    echo "  - Nginx yeniden başlatın: sudo brew services restart nginx"
else
    echo -e "${GREEN}✅ Port 80 kullanılabilir${NC}"
fi

# Restart nginx
echo ""
echo "🔄 Nginx yeniden başlatılıyor..."
sudo brew services restart nginx
sleep 2

# Check nginx status
if sudo brew services list | grep nginx | grep -q "started"; then
    echo -e "${GREEN}✅ Nginx başarıyla başlatıldı${NC}"
else
    echo -e "${RED}❌ Nginx başlatılamadı${NC}"
    echo "Log kontrolü: tail -f /opt/homebrew/var/log/nginx/error.log"
    exit 1
fi

# Flush DNS cache
echo ""
echo "🗑️  DNS cache temizleniyor..."
sudo dscacheutil -flushcache
sudo killall -HUP mDNSResponder 2>/dev/null || true
echo -e "${GREEN}✅ DNS cache temizlendi${NC}"

# Summary
echo ""
echo "=========================================="
echo -e "${GREEN}🎉 Kurulum Tamamlandı!${NC}"
echo "=========================================="
echo ""
echo "📋 Tüm URL'ler:"
echo "  • Ana Sayfa: http://demosaas.local"
echo "  • Admin: http://admin.demosaas.local"
echo "  • API: http://api.demosaas.local/health"
echo ""
echo "📱 Demo Siteler:"
echo "  • Portfolio: http://my-portfolio.demosaas.local"
echo "  • Blog: http://my-blog.demosaas.local"
echo "  • E-commerce: http://my-store.demosaas.local"
echo "  • Landing: http://my-landing.demosaas.local"
echo ""
echo "⚠️  Tüm template server'larının çalıştığından emin olun:"
echo "  pnpm dev"
echo ""
echo "📊 Nginx yönetimi:"
echo "  sudo brew services start nginx     # Başlat"
echo "  sudo brew services stop nginx      # Durdur"
echo "  sudo brew services restart nginx   # Yeniden başlat"
echo "  sudo brew services list | grep nginx  # Durum"
echo ""
echo "📝 Log kontrolü:"
echo "  tail -f /opt/homebrew/var/log/nginx/access.log"
echo "  tail -f /opt/homebrew/var/log/nginx/error.log"
echo ""
