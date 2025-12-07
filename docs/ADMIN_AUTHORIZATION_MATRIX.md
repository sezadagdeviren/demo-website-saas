# Admin Panel Yetkilendirme & Özellik Matrisi

## Yetki Seviyeleri

### 1. **SITE ADMIN** (Müşteri/Organization Owner)
Normal kullanıcıların sitelerini yönettiği panel.
- **Erişim**: `/apps/marketplace/dashboard/*` veya site-specific admin
- **Hedef**: Müşterinin kendi sitesini kolayca özelleştirmesi

### 2. **SUPER ADMIN** (Platform Yöneticisi)
Tüm platformu yöneten, riskli ayarlara erişebilen panel.
- **Erişim**: `/apps/admin/dashboard/*`
- **Hedef**: Platform yönetimi ve teknik kontrol

---

## Özellik Matrisi

### 🟢 SITE ADMIN Features (Organization/Site Owner)

#### A. Marka Kimliği
```typescript
interface BrandSettings {
  primaryColor: string;     // HEX color
  secondaryColor: string;   // HEX color
  logo: File | string;      // Upload veya URL
  favicon: File | string;   // Upload veya URL
}
```
**Neden Site Admin?**
- Müşteri bağımsız kurumsal kimlik yönetimi
- Pazarlama avantajı: "Kendi markanızı yansıtın"
- Düşük risk: Sadece görsel değişiklikler

#### B. Görsel Alanlar
```typescript
interface VisualContent {
  heroBanner: File | string;
  heroVideo?: string;       // YouTube/Vimeo URL
  aboutImage: File | string;
  galleryImages: File[] | string[];
}
```
**Neden Site Admin?**
- İçerik müşteriye ait
- Sık güncellenebilir
- Teknik risk yok

#### C. Blok Yönetimi
```typescript
interface BlockOrder {
  blocks: Array<{
    id: string;           // 'hero', 'about', 'services', etc.
    order: number;
    visible: boolean;
  }>;
}
```
**Neden Site Admin?**
- A/B testing için
- Layout optimizasyonu
- Geri alınabilir (default'a dönüş)

#### D. Tipografi
```typescript
interface Typography {
  headingFont: 'Inter' | 'Roboto' | 'Montserrat' | 'Playfair';
  bodyFont: 'Inter' | 'Roboto' | 'Open Sans';
}
```
**Neden Site Admin?**
- Sınırlı seçenekler = Güvenli
- Marka kimliği parçası
- Performance etkilemez (pre-loaded fonts)

---

### 🔴 SUPER ADMIN Features (Platform Owner Only)

#### A. Şablon Değişimi
```typescript
interface TemplateChange {
  currentTemplate: string;
  newTemplate: string;
  requiresCodeChange: boolean;
  estimatedCost: number;
}
```
**Neden SADECE Super Admin?**
- ⚠️ Yüksek risk: Site çökebilir
- 💰 Ek ücretli işlem
- 🔧 Kod değişikliği gerekebilir
- ✅ Profesyonel inceleme gerekir

#### B. Global Stil Değişkenleri
```typescript
interface GlobalStyles {
  maxWidth: string;         // '1280px', '1440px'
  gridColumns: number;      // 12, 16
  breakpoints: {
    mobile: number;         // 640
    tablet: number;         // 768
    desktop: number;        // 1024
  };
  spacing: {
    unit: number;           // 4px, 8px
  };
}
```
**Neden SADECE Super Admin?**
- ⚠️ Tüm responsive tasarımı etkiler
- 🎯 Performance kritik
- 📱 Accessibility standartlarını korur
- 🔧 Teknik bilgi gerektirir

#### C. API Anahtarları & Integrations
```typescript
interface ApiKeys {
  googleAnalytics?: string;
  googleTagManager?: string;
  facebookPixel?: string;
  aiApiKey?: string;        // YZ servisleri
  paymentGateway?: {
    publicKey: string;
    secretKey: string;      // Encrypted
  };
  emailService?: {
    apiKey: string;
    domain: string;
  };
}
```
**Neden SADECE Super Admin?**
- 🔐 Hassas veriler
- 💳 Ödeme bilgileri
- ⚠️ Yanlış giriş site fonksiyonlarını bozar
- 🛡️ Güvenlik riski yüksek

#### D. CSS/JS Enjeksiyonu
```typescript
interface CustomCode {
  customCSS?: string;
  customJS?: string;
  headScripts?: string[];   // Tracking codes
  bodyScripts?: string[];
  approved: boolean;        // Manual review
  sandboxed: boolean;       // Security check
}
```
**Neden SADECE Super Admin?**
- ⚠️ XSS riski
- 📉 Performance düşüşü riski
- 🐛 Site bozulma riski
- ✅ Code review gerekli
- 🔒 Sandbox kontrolü şart

---

## Implementation Plan

### Phase 1: Database Schema
```prisma
model SiteConfiguration {
  id                String   @id @default(cuid())
  siteId            String   @unique
  
  // Site Admin Ayarları
  brandSettings     Json?    // primaryColor, secondaryColor, logo, favicon
  visualContent     Json?    // banners, videos, images
  blockOrder        Json?    // block sıralaması
  typography        Json?    // font seçimleri
  
  // Super Admin Ayarları
  globalStyles      Json?    // grid, spacing, breakpoints
  apiKeys           Json?    // encrypted keys
  customCode        Json?    // CSS/JS injection (reviewed)
  
  // Metadata
  lastUpdated       DateTime @updatedAt
  updatedBy         String?  // userId
  
  site              Site     @relation(fields: [siteId], references: [id], onDelete: Cascade)
}
```

### Phase 2: API Endpoints

**Site Admin APIs** (Organization Owner erişir)
```
PUT  /api/v1/sites/:id/branding
PUT  /api/v1/sites/:id/content
PUT  /api/v1/sites/:id/blocks
PUT  /api/v1/sites/:id/typography
```

**Super Admin APIs** (Platform Admin erişir)
```
PUT  /api/v1/admin/sites/:id/template
PUT  /api/v1/admin/sites/:id/global-styles
PUT  /api/v1/admin/sites/:id/api-keys
PUT  /api/v1/admin/sites/:id/custom-code (requires approval)
```

### Phase 3: UI Components

**Site Admin Dashboard** (`/apps/marketplace/dashboard/sites/:id/customize`)
- 🎨 Brand Identity tab
- 🖼️ Visual Content tab
- 📦 Block Manager tab
- 🔤 Typography tab

**Super Admin Dashboard** (`/apps/admin/dashboard/sites/:id/advanced`)
- 🎭 Template Manager
- ⚙️ Global Styles
- 🔑 API Keys
- 💻 Custom Code (with approval flow)

---

## Güvenlik & Validasyon

### Site Admin Korumaları
```typescript
// Color validation
const isValidColor = (color: string) => /^#[0-9A-F]{6}$/i.test(color);

// Image size limits
const MAX_LOGO_SIZE = 2 * 1024 * 1024; // 2MB
const MAX_BANNER_SIZE = 5 * 1024 * 1024; // 5MB

// Font whitelist
const ALLOWED_FONTS = ['Inter', 'Roboto', 'Montserrat', 'Playfair', 'Open Sans'];
```

### Super Admin Korumaları
```typescript
// API key encryption
const encryptApiKey = (key: string) => encrypt(key, process.env.ENCRYPTION_KEY);

// Code sanitization
const sanitizeCustomCode = (code: string) => {
  // Remove dangerous patterns
  const dangerous = ['eval(', 'Function(', 'innerHTML', 'document.write'];
  // CSP validation
  // Sandbox execution
};

// Approval workflow
interface CodeReview {
  code: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  reviewedBy?: string;
  reviewedAt?: Date;
  notes?: string;
}
```

---

## Pazarlama Avantajları

### Site Admin Features
✅ "Kendi markanızı yansıtın - Logo ve renkleri kendiniz yönetin"
✅ "İstediğiniz zaman içeriğinizi güncelleyin"
✅ "A/B testing için blok sıralamasını değiştirin"
✅ "Profesyonel fontlar arasından seçim yapın"

### Super Admin Premium
💎 "Şablon değişikliği hizmeti (ek ücretli)"
💎 "Özel tasarım ve teknik destek"
💎 "Gelişmiş entegrasyonlar"
💎 "Custom code desteği (inceleme sonrası)"

---

## Next Steps

1. ✅ Schema update (SiteConfiguration)
2. ⏳ Site Admin APIs
3. ⏳ Super Admin APIs  
4. ⏳ Brand Identity UI
5. ⏳ Visual Content Manager
6. ⏳ Block Order Manager
7. ⏳ Advanced Settings UI (Super Admin)

**Estimated Time: 12-15 hours**
