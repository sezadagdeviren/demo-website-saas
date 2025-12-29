#!/bin/bash

# API URL
API_URL="http://localhost:4000/api/v1"

# Terminal Renkleri
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${BLUE}🐳 Docker Multi-Tenant Testi Başlıyor...${NC}"

# 1. Login to get token
echo -e "🔑 Giriş yapılıyor..."
LOGIN_RES=$(curl -s -X POST "$API_URL/admin/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com", "password":"SuperAdmin123!"}')
TOKEN=$(echo $LOGIN_RES | grep -o '"token":"[^"]*' | cut -d'"' -f4)

if [ -z "$TOKEN" ]; then
    echo -e "${RED}❌ Giriş başarısız!${NC}"
    exit 1
fi

# 2. Create a test Hosting Plan with specific limits
echo -e "\n${BLUE}📦 Test Hosting Paketi oluşturuluyor (Nano Limits)...${NC}"
PLAN_RES=$(curl -s -X POST "$API_URL/hosting-plans" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Docker Test Plan",
    "description": "2 Core - 1GB RAM Limit Test",
    "price": 200,
    "cpu": "2 Cores",
    "ram": "1 GB",
    "features": {"performance": "High"}
  }')
PLAN_ID=$(echo $PLAN_RES | grep -oE '"id":"[^"]+"' | cut -d'"' -f4 | head -n 1)
echo -e "${GREEN}✅ Paket oluşturuldu ID: $PLAN_ID${NC}"

# 3. Create a Payment (Order)
echo -e "\n${BLUE}💳 Test Siparişi oluşturuluyor...${NC}"
CREATE_ORDER_RES=$(curl -s -X POST "$API_URL/paytr-payments" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{
    \"amount\": 1800,
    \"templateId\": \"template_landing\",
    \"hostingPlanId\": \"$PLAN_ID\",
    \"userEmail\": \"docker-test@example.com\",
    \"userName\": \"Docker Tester\",
    \"metadata\": {
        \"domain\": \"docker-tenant-test.com\",
        \"purchaseScenario\": \"DOMAIN_AND_HOSTING\"
    }
  }")
PAYMENT_ID=$(echo $CREATE_ORDER_RES | grep -oE '"id":"[^"]+"' | cut -d'"' -f4 | head -n 1)
echo -e "${GREEN}✅ Sipariş oluşturuldu ID: $PAYMENT_ID${NC}"

# 4. Simulate Success to trigger Provisioning
echo -e "\n${BLUE}⚡ Ödeme simüle ediliyor ve Docker tetikleniyor...${NC}"
SIM_RES=$(curl -s -X POST "$API_URL/paytr-payments/$PAYMENT_ID/simulate-success" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json")

if [[ $SIM_RES == *"\"status\":\"success\""* ]]; then
    echo -e "${GREEN}✅ Simülasyon başarılı! Provisioning'in tamamlanması için 5 saniye bekleniyor...${NC}"
    sleep 5
    
    # 5. Check Docker
    echo -e "\n${BLUE}🐋 Docker Inspect Sonuçları:${NC}"
    # Müşteri domainine göre konteyner adını bulmaya çalış (DockerService.ts: tenant-siteId-domain)
    # Basitçe managed label ile arayalım
    docker ps --filter "label=demo-saas.domain=docker-tenant-test.com" --format "table {{.ID}}\t{{.Names}}\t{{.Status}}"
    
    CONTAINER_NAME=$(docker ps --filter "label=demo-saas.domain=docker-tenant-test.com" --format "{{.Names}}")
    
    if [ -n "$CONTAINER_NAME" ]; then
        echo -e "\n${BLUE}📊 Kaynak Limitleri ve Traefik Yönlendirmesi Doğrulanıyor:${NC}"
        docker inspect $CONTAINER_NAME --format 'CPU Limit: {{.HostConfig.NanoCPUs}} | Memory: {{.HostConfig.Memory}} | Traefik: {{index .Config.Labels "traefik.enable"}} | Route: {{index .Config.Labels (printf "traefik.http.routers.tenant-%s.rule" (index .Config.Labels "demo-saas.tenant-id"))}}'
        
        # Real-time stats snapshot
        echo -e "\n${BLUE}📈 Docker Stats:${NC}"
        docker stats $CONTAINER_NAME --no-stream
    else
        echo -e "${RED}❌ HATA: Konteyner bulunamadı! API loglarını kontrol edin.${NC}"
    fi
else
    echo -e "${RED}❌ HATA: Simülasyon başarısız!${NC}"
    echo $SIM_RES
fi

echo -e "\n${GREEN}--- Docker Multi-Tenant Testi Tamamlandı ---${NC}"
