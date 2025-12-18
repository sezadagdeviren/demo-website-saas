# 🔧 Kritik Hata Düzeltmeleri

**Tarih:** 2025-12-09 03:57  
**Durum:** 2 Kritik Hata Tespit Edildi

---

## 🔴 Hata 1: NextAuth JWT Decryption Failed

### Sorun
```
[next-auth][error][JWT_SESSION_ERROR] decryption operation failed
[next-auth][warn][NO_SECRET]
[next-auth][warn][NEXTAUTH_URL]
```

### Sebep
NextAuth için gerekli environment variables eksik:
- `NEXTAUTH_SECRET` - JWT encryption için gerekli
- `NEXTAUTH_URL` - NextAuth callback URL'i için gerekli

### Çözüm

#### 1. Root `.env` dosyasına ekle:
```env
# NextAuth Configuration
NEXTAUTH_SECRET=your-super-secret-nextauth-key-change-in-production-min-32-chars
NEXTAUTH_URL=http://localhost:3000
```

#### 2. `apps/marketplace/.env.local` oluştur:
```env
NEXTAUTH_SECRET=your-super-secret-nextauth-key-change-in-production-min-32-chars
NEXTAUTH_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:4000
```

#### 3. Secret key oluştur (güvenli):
```bash
# Terminal'de çalıştır
openssl rand -base64 32
```

Bu komutu çalıştırıp çıktıyı `NEXTAUTH_SECRET` olarak kullan.

---

## 🔴 Hata 2: Site Creation API 400 Error

### Sorun
```
POST /api/v1/sites 400 9.048 ms - 196
Order failed AxiosError ödeme sisteminde sorun var
```

### Sebep
Checkout sayfasında site creation API'ye gönderilen data yanlış:
```typescript
// YANLIŞ (satır 192-199):
await api.sites.create({
    organizationId,        // ❌ API bu field'ı beklemiyor
    templateId: item.template.id,
    name: item.template.name,
    slug: item.domain,
    environment: 'DEMO',
    hostingPlanId: item.hostingPlan  // ❌ API bu field'ı beklemiyor
});
```

API'nin beklediği schema:
```typescript
{
    templateId: string;
    name: string;
    slug: string;
    environment?: 'DEMO' | 'PRODUCTION';
    // organizationId ve hostingPlanId KABUL EDİLMİYOR!
}
```

### Çözüm

`apps/marketplace/src/app/checkout/page.tsx` dosyasını düzelt:

**Satır 191-200'ü değiştir:**
```typescript
// 3. Create Sites
for (const item of items) {
    await api.sites.create({
        templateId: item.template.id,
        name: item.template.name,
        slug: item.domain,
        environment: 'PRODUCTION'  // Ödeme yapıldığı için PRODUCTION
    });
}
```

---

## 📋 Düzeltme Adımları

### Adım 1: Environment Variables Ekle

```bash
# 1. Root .env dosyasını düzenle
nano /Users/seza/Desktop/demo-website-saas/.env

# Dosyanın sonuna ekle:
NEXTAUTH_SECRET=$(openssl rand -base64 32)
NEXTAUTH_URL=http://localhost:3000
```

### Adım 2: Marketplace .env.local Oluştur

```bash
# 2. Marketplace için .env.local oluştur
cat > /Users/seza/Desktop/demo-website-saas/apps/marketplace/.env.local << 'EOF'
NEXTAUTH_SECRET=your-super-secret-nextauth-key-change-in-production-min-32-chars
NEXTAUTH_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:4000
EOF
```

### Adım 3: Checkout Page Düzelt

Aşağıdaki değişikliği yap:

**Dosya:** `apps/marketplace/src/app/checkout/page.tsx`

**Satır 191-200:**
```typescript
// ÖNCE (YANLIŞ):
for (const item of items) {
    await api.sites.create({
        organizationId,
        templateId: item.template.id,
        name: item.template.name,
        slug: item.domain,
        environment: 'DEMO',
        hostingPlanId: item.hostingPlan
    });
}

// SONRA (DOĞRU):
for (const item of items) {
    await api.sites.create({
        templateId: item.template.id,
        name: item.template.name,
        slug: item.domain,
        environment: 'PRODUCTION'
    });
}
```

### Adım 4: Sunucuları Yeniden Başlat

```bash
# Terminal'de Ctrl+C ile durdur
# Sonra yeniden başlat:
pnpm dev --concurrency 15
```

---

## 🔍 Ek Sorunlar ve Öneriler

### 1. Hosting Plan ID Kaydedilmiyor

**Sorun:** Site oluşturulurken `hostingPlanId` kaydedilmiyor.

**Çözüm:** API'yi güncelle veya site oluşturulduktan sonra update et:

```typescript
// Site oluşturduktan sonra:
for (const item of items) {
    const site = await api.sites.create({
        templateId: item.template.id,
        name: item.template.name,
        slug: item.domain,
        environment: 'PRODUCTION'
    });
    
    // Hosting plan'ı ayrıca kaydet (eğer API destekliyorsa)
    if (item.hostingPlan) {
        await api.sites.update(site.data.id, {
            hostingPlanId: item.hostingPlan
        });
    }
}
```

### 2. Organization ID Otomatik Alınıyor

API, authenticated user'ın organizationId'sini otomatik olarak alıyor. Bu doğru bir yaklaşım.

### 3. Payment Flow İyileştirmesi

Şu anki flow:
1. Register/Login ✅
2. Get Organization ✅
3. Create Sites ⚠️ (Hatalı data)
4. Create Payment ✅

Önerilen flow:
1. Register/Login
2. Get Organization
3. Create Sites (DOĞRU data ile)
4. Create Payment
5. Payment başarılıysa → Sites'ı PRODUCTION'a çevir
6. Payment başarısızsa → Sites'ı sil veya DEMO'da bırak

---

## 🎯 Test Senaryosu

### Test 1: NextAuth Düzeltmesi
```bash
# 1. .env dosyalarını düzelt
# 2. Sunucuları yeniden başlat
# 3. http://localhost:3000 aç
# 4. Login yap
# 5. NextAuth hatası olmamalı
```

### Test 2: Site Creation Düzeltmesi
```bash
# 1. checkout/page.tsx'i düzelt
# 2. Sunucuları yeniden başlat
# 3. Template seç ve sepete ekle
# 4. Checkout'a git
# 5. Tüm adımları tamamla
# 6. "Siparişi Tamamla" butonuna tıkla
# 7. Site başarıyla oluşturulmalı (400 hatası olmamalı)
```

---

## 📝 Düzeltme Sonrası Kontrol Listesi

- [ ] `.env` dosyasına `NEXTAUTH_SECRET` ve `NEXTAUTH_URL` eklendi
- [ ] `apps/marketplace/.env.local` oluşturuldu
- [ ] `checkout/page.tsx` dosyası düzeltildi (satır 191-200)
- [ ] Sunucular yeniden başlatıldı
- [ ] NextAuth hatası kayboldu
- [ ] Site creation 400 hatası kayboldu
- [ ] Checkout flow baştan sona test edildi

---

## 🚀 Hızlı Düzeltme Komutu

Tüm düzeltmeleri otomatik yapmak için:

```bash
cd /Users/seza/Desktop/demo-website-saas

# 1. NEXTAUTH_SECRET oluştur ve .env'e ekle
echo "" >> .env
echo "# NextAuth Configuration" >> .env
echo "NEXTAUTH_SECRET=$(openssl rand -base64 32)" >> .env
echo "NEXTAUTH_URL=http://localhost:3000" >> .env

# 2. Marketplace .env.local oluştur
cat > apps/marketplace/.env.local << 'EOF'
NEXTAUTH_SECRET=$(openssl rand -base64 32)
NEXTAUTH_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:4000
EOF

echo "✅ Environment variables eklendi!"
echo "⚠️  Şimdi apps/marketplace/src/app/checkout/page.tsx dosyasını manuel olarak düzelt"
echo "📝 Satır 191-200'deki site creation kodunu düzelt"
echo "🔄 Sonra sunucuları yeniden başlat: pnpm dev --concurrency 15"
```

---

**Hazırlayan:** AI Assistant  
**Tarih:** 2025-12-09 03:57  
**Öncelik:** YÜKSEK - Hemen düzelt!
