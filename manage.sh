#!/bin/bash

# Multi-Tenant SaaS Yönetim Paneli
# Bu script yerel ve üretim ortamı yönetimini tek elden toplar.

set -e

# Terminal Renkleri
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m'

show_help() {
    echo "Kullanım: ./manage.sh [komut] [args]"
    echo ""
    echo "Komutlar:"
    echo "  local                 : Yerel Docker + Cloudflare Tunnel (Geçici URL)"
    echo "  prod                  : Üretim Docker (VDS)"
    echo "  setup [local|prod]    : Ortamı ilk kez kurar"
    echo "  deploy prod           : Üretim dağıtımı yapar"
    echo "  restart [api|all]     : Servisleri yeniden başlatır"
    echo "  logs [service]        : Logları gösterir"
    echo "  db [migrate|seed]     : DB işlemleri"
    echo ""
}

COMMAND=$1
ENV=$2

if [ -z "$COMMAND" ]; then
    show_help
    exit 0
fi

generate_secret() {
    openssl rand -base64 32
}

setup_local() {
    echo "--- Yerel Ortam Kurulumu Başlıyor ---"
    cp infrastructure/env/templates/.env.local.template .env
    cp infrastructure/env/templates/.env.local.template apps/api/.env
    cp infrastructure/env/templates/.env.local.template apps/admin/.env.local
    cp infrastructure/env/templates/.env.local.template apps/marketplace/.env.local
    docker-compose up -d
    pnpm install
    echo "Veritabanı migration'ları uygulanıyor (migrate dev)..."
    npx prisma migrate dev --name init
    pnpm db:seed
    echo "--- Kurulum Tamamlandı! 'pnpm dev' ile başlatabilirsiniz. ---"
}

setup_prod() {
    echo "--- Üretim Ortamı Kurulumu Başlıyor ---"
    
    if [ ! -f .env.production ]; then
        cp infrastructure/env/templates/.env.prod.template .env.production
        
        # Otomatik Sır Üretimi (Secret Generation)
        echo "Güvenli anahtarlar üretiliyor..."
        JWT_SECRET=$(generate_secret)
        COOKIE_SECRET=$(generate_secret)
        NEXTAUTH_SECRET=$(generate_secret)
        
        sed -i '' "s/AUTO_GENERATE_JWT_SECRET/$JWT_SECRET/g" .env.production
        sed -i '' "s/AUTO_GENERATE_COOKIE_SECRET/$COOKIE_SECRET/g" .env.production
        sed -i '' "s/AUTO_GENERATE_NEXTAUTH_SECRET/$NEXTAUTH_SECRET/g" .env.production
        
        echo "BİLGİ: .env.production oluşturuldu ve güvenli anahtarlar otomatik eklendi."
    fi

    # Log Yönetimi (PM2 Logrotate)
    if ! pm2 list | grep -q "pm2-logrotate"; then
        echo "Log yönetimi kuruluyor (pm2-logrotate)..."
        pm2 install pm2-logrotate
        pm2 set pm2-logrotate:max_size 10M
        pm2 set pm2-logrotate:retain 5
        pm2 set pm2-logrotate:compress true
    fi

    docker-compose up -d
    pnpm install
    pnpm build
    
    echo "Üretim veritabanı güncelleniyor (migrate deploy)..."
    npx prisma migrate deploy
    
    pm2 start ecosystem.config.js --env production
    echo "--- Üretim Ortamı Hazır! ---"
}

deploy_prod() {
    echo "--- Üretim Dağıtımı Başlıyor ---"
    
    # Otomatik Yedekleme
    echo "Dağıtım öncesi veritabanı yedekleniyor..."
    TIMESTAMP=$(date +%Y%m%d_%H%M%S)
    docker exec db-postgres pg_dump -U postgres demo_saas > "backups/db_backup_$TIMESTAMP.sql"
    
    git pull origin main
    pnpm install
    pnpm build
    
    echo "Veritabanı şeması güncelleniyor..."
    npx prisma migrate deploy
    
    pm2 restart all
    echo "--- Dağıtım Başarıyla Tamamlandı! ---"
}

local_env() {
    echo -e "${BLUE}--- Yerel Geliştirme Ortamı Başlatılıyor ---${NC}"
    if [ ! -f .env.local ]; then
        echo -e "${RED}❌ HATA: .env.local bulunamadı! Lütfen önce './manage.sh setup local' çalıştırın.${NC}"
        exit 1
    fi
    cp .env.local .env
    # Uygulama içine de kopyalayalım
    cp .env.local apps/api/.env.local
    cp .env.local apps/admin/.env.local
    cp .env.local apps/marketplace/.env.local
    
    docker-compose -f docker-compose.yml -f docker-compose.local.yml up -d
    
    echo -e "${GREEN}✅ Docker servisleri (DBs + API + Traefik) ayakta.${NC}"
    echo -e "${BLUE}☁️ Cloudflare Tunnel başlatılıyor (Geçici URL için)...${NC}"
    
    # Cloudflared'i docker ile çalıştırarak local port 80'i (Traefik) dışarı açıyoruz
    docker run --rm --name cloudflared_tunnel --network host cloudflare/cloudflared:latest tunnel --url http://localhost:80
}

prod_env() {
    echo -e "${RED}--- Üretim Ortamı (VDS) Başlatılıyor ---${NC}"
    if [ ! -f .env.prod ]; then
        echo -e "${RED}❌ HATA: .env.prod bulunamadı! Lütfen önce './manage.sh setup prod' çalıştırın.${NC}"
        exit 1
    fi
    cp .env.prod .env
    # Üretim için ayrı bir isim istenmişse .env.production olarak da tutabiliriz
    cp .env.prod .env.production
    
    docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
    echo -e "${GREEN}✅ Üretim servisleri yayında.${NC}"
}

case $COMMAND in
    "local")
        local_env
        ;;
    "prod")
        prod_env
        ;;
    "setup")
        if [ "$ENV" == "local" ]; then
            echo -e "${BLUE}--- Yerel Kurulum Başlatılıyor ---${NC}"
            # Eğer .env.local yoksa hazırlayalım (örnekten kopya çek veya mevcut olanı koru)
            [ ! -f .env.local ] && cp infrastructure/env/templates/.env.local.template .env.local
            local_env
            pnpm install
            echo "Veritabanı migration'ları uygulanıyor..."
            npx prisma migrate dev --name init
            pnpm db:seed
        elif [ "$ENV" == "prod" ]; then
            echo -e "${RED}--- Üretim Kurulum Başlatılıyor ---${NC}"
            [ ! -f .env.prod ] && cp infrastructure/env/templates/.env.prod.template .env.prod
            
            # Otomatik Secret Generation if needed
            if grep -q "AUTO_GENERATE" .env.prod; then
                echo "Güvenli anahtarlar üretiliyor..."
                JWT_SECRET=$(generate_secret)
                COOKIE_SECRET=$(generate_secret)
                NEXTAUTH_SECRET=$(generate_secret)
                
                # macOS compatible sed
                sed -i '' "s/AUTO_GENERATE_JWT_SECRET/$JWT_SECRET/g" .env.prod
                sed -i '' "s/AUTO_GENERATE_COOKIE_SECRET/$COOKIE_SECRET/g" .env.prod
                sed -i '' "s/AUTO_GENERATE_NEXTAUTH_SECRET/$NEXTAUTH_SECRET/g" .env.prod
            fi
            prod_env
            pnpm install
            pnpm build
            npx prisma migrate deploy
        else
            show_help
        fi
        ;;
    "deploy")
        deploy_prod
        ;;
    "restart")
        pm2 restart "$ENV"
        ;;
    "logs")
        pm2 logs "$ENV"
        ;;
    "db")
        if [ "$ENV" == "migrate" ]; then
            pnpm db:migrate
        elif [ "$ENV" == "seed" ]; then
            pnpm db:seed
        fi
        ;;
    *)
        show_help
        ;;
esac
