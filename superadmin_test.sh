#!/bin/bash

# superadmin_test.sh
# Kapsamlı Super Admin API test scripti

API_URL="https://api.digitalcrossmarketing.com/api/v1"
ADMIN_EMAIL="admin@example.com"
ADMIN_PASSWORD="SuperAdmin123!"

echo "--- 🚀 Kapsamlı Super Admin API Test Başlıyor ---"

# Renk tanımları
GREEN='\033[0;32m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 1. Login ve Token Alma
echo -e "${BLUE}🔑 Giriş yapılıyor: $ADMIN_EMAIL...${NC}"
LOGIN_RESPONSE=$(curl -s -X POST "$API_URL/admin/login" \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"$ADMIN_EMAIL\", \"password\":\"$ADMIN_PASSWORD\"}")

TOKEN=$(echo $LOGIN_RESPONSE | grep -o '"token":"[^"]*' | cut -d'"' -f4)

if [ -z "$TOKEN" ]; then
    echo -e "${RED}❌ HATA: Giriş yapılamadı veya token alınamadı!${NC}"
    echo "Yanıt: $LOGIN_RESPONSE"
    exit 1
fi

echo -e "${GREEN}✅ Giriş başarılı! Token alındı.${NC}"
echo ""

# Yardımcı fonksiyon: GET API çağrısı yap
test_get_api() {
    local endpoint=$1
    local name=$2
    echo -e "${BLUE}🔍 Test ediliyor: $name ($endpoint)${NC}"
    
    RESPONSE=$(curl -s -X GET "$API_URL$endpoint" \
      -H "Authorization: Bearer $TOKEN" \
      -H "Content-Type: application/json")
    
    # Success kontrolü (hem "success" hem de true/false başarı sayılabilir)
    if [[ $RESPONSE == *"\"status\":\"success\""* ]] || [[ $RESPONSE == *"\"success\":true"* ]] || [[ $RESPONSE == *"\"status\":200"* ]]; then
        echo -e "${GREEN}✅ Başarılı!${NC}"
        # Verinin bir kısmını göster
        echo "Örnek Veri: $(echo $RESPONSE | cut -c1-150)..."
    else
        echo -e "${RED}❌ HATA: API yanıtı başarısız!${NC}"
        echo "Yanıt: $RESPONSE"
    fi
    echo "-------------------------------------------"
}

# --- GRUP 1: GENEL ADMİN YÖNETİMİ ---
echo -e "\n${BLUE}=== GRUP 1: GENEL ADMİN YÖNETİMİ ===${NC}"
test_get_api "/admin/settings" "Genel Ayarlar"
test_get_api "/admin/stats" "İstatistikler (Genel Bakış)"
test_get_api "/admin/stats/growth" "Büyüme İstatistikleri"
test_get_api "/admin/users" "Kullanıcı Listesi"
test_get_api "/admin/sites" "Site Listesi"
test_get_api "/admin/audit-logs" "Denetim Kayıtları"
test_get_api "/admin/activity" "Son Aktiviteler"
test_get_api "/admin/orders" "Sipariş Listesi"

# --- GRUP 2: HOSTİNG VE DOMAİN YÖNETİMİ ---
echo -e "\n${BLUE}=== GRUP 2: HOSTİNG VE DOMAİN YÖNETİMİ ===${NC}"
test_get_api "/admin/sites/providers" "Hosting Sağlayıcı Listesi"
test_get_api "/domains" "Tüm Domainler (Super Admin)"
test_get_api "/hosting-plans" "Hosting Paketleri Listesi"

# --- GRUP 3: İÇERİK VE TEMPLATE YÖNETİMİ ---
echo -e "\n${BLUE}=== GRUP 3: İÇERİK VE TEMPLATE YÖNETİMİ ===${NC}"
test_get_api "/templates" "Template Listesi"
test_get_api "/dashboard/stats" "Dashboard Grafik Verileri"

# --- GRUP 4: ÖDEME VE FİNANSAL TAKİP ---
echo -e "\n${BLUE}=== GRUP 4: ÖDEME VE FİNANSAL TAKİP ===${NC}"
test_get_api "/paytr-payments" "Tüm Ödemeler Listesi"
test_get_api "/paytr-payments/stats/overview" "Ödeme İstatistikleri"

# --- GRUP 5: SİPARİŞ YAŞAM DÖNGÜSÜ (Yazma & Detay Analiz) ---
echo -e "\n${BLUE}=== GRUP 5: SİPARİŞ YAŞAM DÖNGÜSÜ (Test) ===${NC}"

echo -e "${BLUE}➕ Yeni bir test siparişi oluşturuluyor (Full Detaylı)...${NC}"
CREATE_ORDER_RES=$(curl -s -X POST "$API_URL/paytr-payments" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{
    \"amount\": 1800,
    \"currency\": \"TRY\",
    \"templateId\": \"template_landing\",
    \"hostingPlanId\": \"cmjqbddlj0004uvv7ba02tqkn\",
    \"description\": \"Pro Paket - Şablon + Bulut Hosting\",
    \"userEmail\": \"auto-test@example.com\",
    \"userName\": \"Süper Test Kullanıcısı\",
    \"metadata\": {
        \"isNewDomain\": true,
        \"domain\": \"test-vizyon.com\",
        \"templateName\": \"Kurumsal Vizyon\",
        \"templatePrice\": 1000,
        \"hostingPlanName\": \"Cloud Pro\",
        \"hostingPrice\": 500
    }
  }")

PAYMENT_ID=$(echo $CREATE_ORDER_RES | grep -o '"id":"[^"]*' | head -1 | cut -d'"' -f4)

if [ -n "$PAYMENT_ID" ]; then
    echo -e "${GREEN}✅ Test siparişi oluşturuldu! ID: $PAYMENT_ID${NC}"
    
    echo -e "\n${BLUE}⚡ Ödeme Simülasyonu Başlatılıyor (Otomatik Aktivasyon)...${NC}"
    SIM_RES=$(curl -s -X POST "$API_URL/paytr-payments/$PAYMENT_ID/simulate-success" \
      -H "Authorization: Bearer $TOKEN" \
      -H "Content-Type: application/json")
    
    if [[ $SIM_RES == *"\"status\":\"success\""* ]]; then
        echo -e "${GREEN}✅ Simülasyon Başarılı! Site ve Domain işlemleri tetiklendi.${NC}"
        
        echo -e "\n${BLUE}🌐 Yeni Oluşturulan Site Kontrol Ediliyor...${NC}"
        # jq yüklü ise daha güzel göster
        if command -v jq &> /dev/null; then
            curl -s -X GET "$API_URL/admin/sites" -H "Authorization: Bearer $TOKEN" | jq '.data.sites[0] | {id, name, slug, status, templateId}'
        else
            curl -s -X GET "$API_URL/admin/sites" -H "Authorization: Bearer $TOKEN" | head -n 20
        fi
    else
        echo -e "${RED}❌ HATA: Simülasyon başarısız!${NC}"
        echo "Yanıt: $SIM_RES"
    fi
else
    echo -e "${RED}❌ HATA: Sipariş oluşturulamadı!${NC}"
    echo "Yanıt: $CREATE_ORDER_RES"
fi

echo ""
echo -e "${GREEN}--- 🎉 Tüm Kapsamlı Testler Tamamlandı! ---${NC}"
