# 🏗️ SaaS Platform Mimarisi

**Tarih:** 2025-12-07  
**Versiyon:** 1.0

---

## 📋 Genel Konsept

Multi-tenant SaaS platformu ile kullanıcılar:
1. **Demo modda** template'leri test edebilir (ücretsiz)
2. **Satın alarak** gerçek siteye sahip olabilir
3. **İsteğe bağlı** kendi hostinglerini kullanabilir

---

## 🎯 Environment Türleri

### 1. DEMO Environment (Ücretsiz Test)

**Amaç:** Kullanıcıların template'leri deneyimlemesi

**Özellikler:**
- ✅ Demo site erişimi (`my-site.demosaas.local`)
- ✅ Demo admin paneli erişimi
- ❌ Değişiklikler gerçek veritabanına kaydedilmez
- ❌ Özelleştirmeler kalıcı değil
- ⏰ Session-based veya günlük reset

**Veri Yönetimi:**
```
Demo Site → Geçici Veritabanı (Session/Memory)
Demo Admin → Read-only + Mock data
Değişiklikler → Kaydedilmez veya temp storage
```

**URL Yapısı:**
```
Demo Site:  http://[slug].demosaas.local
Demo Admin: http://[slug].demosaas.local/admin
```

### 2. PRODUCTION Environment (Satın Alınmış)

**Amaç:** Gerçek, canlı web siteleri

**Özellikler:**
- ✅ Gerçek veritabanı
- ✅ Kalıcı değişiklikler
- ✅ Custom domain desteği
- ✅ Özelleştirme seçenekleri
- ✅ SEO ayarları
- ✅ Analytics

**Veri Yönetimi:**
```
Production Site → Dedicated Database Schema
Admin Panel → Full CRUD operations
Değişiklikler → Kalıcı olarak kaydedilir
```

**URL Yapısı:**
```
Default:       http://[slug].demosaas.com
Custom Domain: http://www.mysite.com
Admin:         http://[slug].demosaas.com/admin
```

---

## 💰 Satın Alma Flow'u

### Faz 1: Frontend Only (ŞİMDİ)
```
1. Kullanıcı template seçer
2. "Demo İncele" → DEMO environment
3. "Satın Al" → Fake checkout page
4. Başarılı → DEMO → PRODUCTION conversion
5. Ödeme entegrasyonu YOK (fake success)
```

### Faz 2: Gerçek Ödeme (GELECEK)
```
1. Stripe/PayTR entegrasyonu
2. Gerçek ödeme işlemi
3. Subscription yönetimi
4. Invoice oluşturma
```

---

## 🌐 Hosting & Deployment Stratejisi

### Mevcut Durum: Default Hosting (Faz 1-2)

**Platform tarafından sağlanan hosting:**
- Tüm siteler aynı sunucuda (multi-tenant)
- Nginx subdomain routing
- Shared resources

```
[Platform Server]
├── Site 1 (tenant_1)
├── Site 2 (tenant_2)
├── Site 3 (tenant_3)
└── ...
```

### Gelecek: Flexible Hosting (Faz 3-4)

**3 Hosting Seçeneği:**

#### 1. Platform Hosting (Default)
```
- En basit, otomatik
- Platform tarafından yönetilir
- Kullanıcı hiçbir şey yapmaz
- Aylık ücret dahil
```

#### 2. Custom Hosting (Müşteri Seçimi)
```
- Müşteri kendi hosting'ini getirir
- API key/FTP credentials
- Platform dosyaları deploy eder
- Müşteri yönetiminde
```

#### 3. Self-Hosted (Advanced)
```
- GitHub repo export
- Docker container
- Full control
- Teknik bilgi gerektirir
```

**Veritabanı Seçenekleri:**

| Hosting Tipi | Veritabanı | Yönetim |
|--------------|------------|---------|
| Platform | Platform DB | Platform |
| Custom | Platform DB veya Müşteri DB | Seçime bağlı |
| Self-Hosted | Müşteri DB | Müşteri |

---

## 📊 Database Architecture

### Multi-Tenant Database Strategy

**Shared Database, Shared Schema (ŞİMDİ):**
```sql
-- Tek database, tüm tenant'lar aynı tablolarda
Sites
  - id
  - organizationId  <- Tenant separator
  - environment     <- DEMO / PRODUCTION
  
Users
  - id
  - organizationId
```

**장점:**
- ✅ Basit implementasyon
- ✅ Maliyet efektif
- ✅ Kolay yönetim

**单점:**
- ❌ Security concerns (iyi authorization gerekli)
- ❌ Scalability limits
- ❌ Performance (çok tenant için)

### Future: Database per Tenant (GELECEK)

**Premium müşteriler için:**
```
Organization A → database_org_a
Organization B → database_org_b
```

---

## 🔐 Demo vs Production Data Isolation

### Demo Data Handling

**Seçenek 1: In-Memory Storage (Önerilen için demo)**
```typescript
// Redis veya Memory cache
const demoData = {
  [sessionId]: {
    posts: [...],
    products: [...],
    settings: {...}
  }
}

// Session bitince otomatik temizlenir
```

**Seçenek 2: Temporary Database Tables**
```sql
-- Her demo session için temporary tables
CREATE TEMP TABLE demo_session_123_posts (...);
CREATE TEMP TABLE demo_session_123_products (...);
```

**Seçenek 3: Flagged Records (Basit)**
```sql
-- Demo flag ile normal tablolarda
Posts
  - id
  - siteId
  - isDemo: true
  - sessionId
  - expiresAt

-- Cron job ile cleanup
DELETE FROM Posts WHERE isDemo = true AND expiresAt < NOW();
```

###Production Data
```sql
-- Normal kayıtlar
Posts
  - id
  - siteId
  - isDemo: false  -- veya null
  - ... (diğer alanlar)
```

---

## 🎨 Template Customization Levels

### Level 1: Demo (Ücretsiz)
- ✅ Template görünümü
- ✅ Demo data ile dolu
- ❌ Düzenleme yapılamaz
- ❌ Kaydetme yok

### Level 2: Basic (Satın Alınmış)
- ✅ Kendi içeriğini ekler
- ✅ Temel özelleştirmeler
- ✅ SEO ayarları
- ❌ Tema değişikliği

### Level 3: Premium (Gelecek)
- ✅ Tema özelleştirme (renkler, fontlar)
- ✅ Layout değişiklikleri
- ✅ Custom CSS/JS
- ✅ Advanced features

---

## 📡 API Endpoints Structure

### Site Management
```
POST   /api/v1/sites
  body: { templateId, name, slug, environment }
  → Creates DEMO or PRODUCTION site

GET    /api/v1/sites
  → Lists user's sites (both DEMO and PRODUCTION)

GET    /api/v1/sites/:id
  → Site details

PUT    /api/v1/sites/:id
  → Update site settings

DELETE /api/v1/sites/:id
  → Delete site

POST   /api/v1/sites/:id/upgrade
  → Convert DEMO to PRODUCTION (purchase)
```

### Demo Admin Operations
```
GET    /api/v1/demo/:siteId/posts
  → Get demo posts (mock or session data)

POST   /api/v1/demo/:siteId/posts
  → Create demo post (temporary, not saved)

PUT    /api/v1/demo/:siteId/posts/:id
  → Update demo post (temporary)
```

### Production Admin Operations
```
GET    /api/v1/sites/:siteId/posts
  → Get real posts

POST   /api/v1/sites/:siteId/posts
  → Create real post (saved to DB)
```

---

## 🚀 Deployment Flow

### Demo Site Deployment
```
1. User creates site (environment: DEMO)
2. System generates subdomain: [slug].demosaas.local
3. Nginx config updated (automatic)
4. Template files served (static, no customization)
5. Demo data injected (on-the-fly)
```

### Production Site Deployment
```
1. User purchases template
2. Site upgraded: DEMO → PRODUCTION
3. Dedicated database schema created (future)
4. Custom domain setup (optional)
5. Real data migration starts
6. Admin panel activated
```

---

## 📝 Implementation Roadmap

### ✅ Completed
- [x] Basic site creation
- [x] DEMO environment support
- [x] Nginx subdomain routing
- [x] Template system

### 🔄 In Progress (ŞİMDİ)
- [ ] Site settings page
- [ ] Demo/Production distinction
- [ ] Fake purchase flow

### ⏳ Next Phase
- [ ] Real payment integration
- [ ] Demo data management
- [ ] Admin panel for templates
- [ ] Custom domain support

### 🔮 Future
- [ ] Custom hosting options
- [ ] Self-hosted export
- [ ] Premium customization
- [ ] Multi-database support

---

## 💡 Önemli Kararlar

1. **Demo İçin:** Session-based temporary storage (Redis)
2. **Production İçin:** PostgreSQL (şu anki sistem)
3. **Hosting:** Platform hosting (şimdilik)
4. **Ödeme:** Frontend mock (gerçek entegrasyon sonra)
5. **Customization:** Basic level (advanced sonra)

---

**Son Güncelleme:** 2025-12-07 21:21
