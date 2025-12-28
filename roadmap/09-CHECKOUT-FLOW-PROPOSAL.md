# Checkout Flow Uygulama Önerisi (v1.0)

Bu doküman, `00-SIPARIS-AKIS-SENARYOSU.md` dosyasındaki kararlar doğrultusunda, `/checkout` sayfasının teknik ve fonksiyonel uygulama planını kapsar.

## 1. Mimari Değişiklik: Organizasyon Katmanının Kaldırılması
Mevcut kodda bulunan `Organization` yapısı süreçten tamamen çıkarılacaktır.
- **Eski Akış:** User -> Organization -> Site
- **Yeni Akış:** User -> Site (Direct)
- **Etki:** `api.sites.create` çağrısı artık bir `organizationId` beklemeyecek, doğrudan authenticated user üzerinden işlem yapacaktır.

## 2. Kullanıcı Deneyimi (Frontend Flow)
Mevcut 7 adımlı karmaşık yapı yerine **4 Adımlı Fonksiyonel Akış** önerilmektedir:

### Adım 1: Domain ve Şablon Onayı
- Sepetteki şablonun yanına domain giriş alanı eklenir.
- Kullanıcı domain yazar ve "Sorgula" butonuna basar.
- **Senaryolar:**
    - Domain Müsait: "Domain + Hosting" (Varsayılan)
    - Domain Dolu & Benim: "Sadece Hosting" (E-ticaret yazılımı + Paylaşımlı Hosting)

### Adım 2: Hosting Paketi Seçimi
- `starter`, `pro`, `elite` paketleri kart şeklinde sunulur.
- "Kendi hostingim var" seçeneği (sadece teknik kullanıcılar için) alt tarafta küçük bir link olarak sunulabilir.

### Adım 3: Kimlik ve İletişim Bilgileri (Auth Check)
- Kullanıcı giriş yapmamışsa: **Kayıt Formu** (Ad Soyad, E-posta, Telefon, Şifre).
- Kullanıcı giriş yapmışsa: Bilgiler otomatik çekilir ve doğrudan **Fatura Bilgileri** (Bireysel/Kurumsal) istenir.

### Adım 4: Ödeme Onayı (PayTR)
- Sipariş özeti gösterilir.
- "Ödemeyi Tamamla" butonuna basıldığında arka planda:
    1. User oluşturulur (giriş yapılmamışsa).
    2. Site "PENDING_PAYMENT" statüsünde oluşturulur.
    3. PayTR iframe token'ı alınır ve ekranda PayTR formu açılır.

## 3. Backend Gereksinimleri (API)

### Güncellenecek Endpointler:
- `POST /api/v1/sites`: `organizationId` zorunluluğu kaldırılacak.
- `POST /api/v1/payments/paytr`: Sipariş oluşturma ve site ilişkilendirme mantığı basitleştirilecek.

### Veritabanı (Prisma):
- `Site` modeli `userId` alanına doğrudan sahip olmalı (Zaten mevcutsa, `organizationId` opsiyonel yapılmalı veya silinmeli).

## 4. Teknik Notlar ve Güvenlik
- **Sepet State Yönetimi:** `CartProvider` kullanılmaya devam edilecek ancak sayfa yenilendiğinde verinin kaybolmaması için `localStorage` persistence eklenecek.
- **Password Strength:** Kullanıcı kayıt olurken güçlü şifre politikası (min 8 karakter, sembol, rakam) zorunlu tutulacak.
- **PayTR Callback (IPN):** Ödeme başarılı olduğunda tetiklenen webhook (`POST /api/v1/payments/paytr/callback`), ilgili `Site` kaydını otomatik olarak `ACTIVE` statüsüne çekmeli ve deployment kuyruğunu başlatmalıdır.

## 5. Uygulama Adımları
1. Roadmap dosyasına bu planın işlenmesi.
2. `apps/marketplace/src/app/checkout/page.tsx` dosyasının adımlarının 4'e düşürülmesi.
3. API tarafında "Organization" bağımlılıklarının temizlenmesi.
4. PayTR test modunda uçtan uca test yapılması.
