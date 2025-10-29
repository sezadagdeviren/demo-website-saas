# Multi-Tenant Demo Website SaaS Platformu

## 1. Proje Mimarisi ve Yapılandırma

### 1.1. Proje Yapısı

```
demo-website-saas/
├── apps/
│   ├── admin/         # Yönetim paneli (Next.js)
│   ├── marketplace/   # Demo site pazaryeri (Next.js)
│   └── api/           # Backend API (Express)
├── packages/
│   ├── ui/            # Ortak UI komponentleri
│   ├── database/      # Veritabanı modelleri ve bağlantıları
│   ├── config/        # Konfigürasyon yönetimi
│   └── themes/        # Demo site temaları
├── templates/         # Demo site şablonları
│   ├── e-commerce/    # E-ticaret şablonu
│   ├── portfolio/     # Portfolyo şablonu
│   ├── blog/          # Blog şablonu
│   └── landing/       # Landing page şablonu
└── docker/            # Docker konfigürasyonları
```

### 1.2. Teknoloji Yığını

- **Frontend**: Next.js 14 (App Router), React, TypeScript, Tailwind CSS
- **Backend**: Node.js, Express, TypeScript
- **Veritabanı**: PostgreSQL (ana veritabanı), MongoDB (içerik yönetimi)
- **Önbellek**: Redis
- **Arama**: Elasticsearch veya Algolia
- **Dosya Depolama**: AWS S3 veya Cloudinary
- **Ödeme İşleme**: Stripe, PayPal ve yerel PSP entegrasyonları
- **Deployment**: Vercel (frontend), Serverless (backend)
- **CI/CD**: GitHub Actions
- **Monitoring**: Sentry, LogRocket, OpenTelemetry
- **Feature Flags**: LaunchDarkly veya Flagsmith

## 2. Veritabanı Modeli

### 2.1. Ana Tablolar

- **Users**: Kullanıcı bilgileri
- **Organizations**: Müşteri organizasyonları (bir kullanıcının birden fazla organizasyonu olabilir)
- **Subscriptions**: Abonelik planları ve faturalandırma bilgileri
- **Templates**: Demo site şablonları
- **Sites**: Müşterilerin satın aldığı siteler (demo ve production ayrımı ile)
- **Domains**: Site alan adları
- **Themes**: Site temaları ve renk şemaları
- **Assets**: Medya dosyaları (resimler, videolar)
- **Products**: E-ticaret şablonu için ürünler
- **Orders**: E-ticaret şablonu için siparişler
- **PaymentIntegrations**: Ödeme entegrasyonları
- **Environments**: Demo ve production ortam konfigürasyonları
- **SiteConfigurations**: Site bazlı özelleştirmeler ve ayarlar
- **TenantSettings**: Tenant yaşam döngüsü ve yapılandırma ayarları
- **UsageQuotas**: Tenant bazlı kullanım limitleri ve kotalar
- **FeatureFlags**: Tenant bazlı özellik bayrakları
- **AuditLogs**: Tenant bazlı denetim kayıtları

### 2.2. Multi-Tenant Stratejisi

- Her müşteri için aynı veritabanında ayrı şema (PostgreSQL schema)
- Ortak tablolarda tenant_id ile ayırma
- İçerik için Headless CMS (Strapi/Sanity) ile tenant bazlı ayrım
- Demo ve production ortamları için aynı içerik, farklı konfigürasyon
- Tenant bazlı veri izolasyonu ve erişim kontrolü
- Tenant bazlı yedekleme ve geri yükleme stratejileri

## 3. Backend Servisleri

### 3.1. API Servisleri

- **Auth Service**: Kimlik doğrulama ve yetkilendirme
- **Tenant Service**: Multi-tenant yönetimi ve yaşam döngüsü
- **Template Service**: Demo site şablonları yönetimi
- **Site Service**: Müşteri sitelerinin yönetimi
- **Domain Service**: Alan adı yönetimi ve DNS konfigürasyonu
- **Asset Service**: Medya dosyaları yönetimi
- **Payment Service**: Ödeme işlemleri ve entegrasyonları
- **Analytics Service**: Site analitiği
- **Usage Service**: Tenant bazlı kullanım ölçümü ve kota yönetimi
- **Backup Service**: Tenant bazlı yedekleme ve geri yükleme
- **Feature Flag Service**: Özellik bayrakları yönetimi

### 3.2. Middleware

- **Auth Middleware**: JWT tabanlı kimlik doğrulama
- **Tenant Middleware**: İstek bazlı tenant belirleme
- **Rate Limiting**: Tenant bazlı API isteklerini sınırlandırma
- **Caching**: Tenant bazlı önbellek yönetimi
- **Logging**: Tenant ID ile etiketlenmiş işlem günlükleri
- **Usage Tracking**: Tenant bazlı kullanım izleme
- **Audit Logging**: Veri erişim ve değişiklik denetimi
- **Feature Flag Middleware**: Özellik bayrakları kontrolü

### 3.3. Tenant Yaşam Döngüsü Yönetimi

- **Onboarding**: Tenant oluşturma ve kurulum süreci
  - Demo site oluşturma
  - Trial süresi tanımlama
  - Başlangıç konfigürasyonu
- **Yönetim**: Tenant durumu ve ayarları
  - Aktif/Pasif durumu
  - Kullanım limitleri ve kotalar
  - Özellik bayrakları
- **Offboarding**: Tenant silme ve arşivleme
  - Veri yedekleme
  - Veri silme veya anonimleştirme
  - Arşivleme politikaları

## 4. Frontend Uygulamaları

### 4.1. Marketplace Uygulaması

- **Ana Sayfa**: Demo sitelerin sergilendiği vitrin
- **Demo Görüntüleme**: Demo siteleri canlı önizleme
- **Fiyatlandırma**: Plan ve özelliklerin karşılaştırılması
- **Checkout**: Satın alma süreci
- **Kullanıcı Hesabı**: Kayıt ve giriş sayfaları

### 4.2. Yönetim Paneli

- **Dashboard**: Genel bakış ve istatistikler
- **Site Yönetimi**: Satın alınan sitelerin yönetimi
  - Demo ve production ortamları arasında geçiş
  - Ortam bazlı konfigürasyon
- **İçerik Yönetimi**: Metin, resim ve diğer içeriklerin düzenlenmesi
- **Tema Özelleştirme**: Renk, font ve düzen ayarları
- **Domain Yönetimi**: Alan adı ayarları
- **E-ticaret Yönetimi**: Ürün, kategori ve sipariş yönetimi
- **Ödeme Entegrasyonları**: PSP entegrasyonları ve ayarları
- **Kullanıcı Yönetimi**: Ekip üyeleri ve izinler
- **Analitik**: Site performansı ve ziyaretçi istatistikleri
- **Kullanım İzleme**: Kaynak kullanımı ve kota durumu
- **Yedekleme ve Geri Yükleme**: Veri yedekleme ve geri yükleme işlemleri
- **Özellik Yönetimi**: Modüler özellikleri açma/kapama

### 4.3. Demo Site Şablonları

- **E-ticaret**: Ürün listeleme, sepet, ödeme sayfaları
- **Portfolyo**: Çalışma sergileme, hizmet tanıtımı
- **Blog**: İçerik yayınlama, kategori ve etiket sistemi
- **Landing Page**: Tek sayfalık tanıtım sitesi

## 5. Özelleştirme Sistemi

### 5.1. Tema Motoru

- **Tema Şemaları**: JSON bazlı tema tanımlamaları
- **Değişken Sistemi**: CSS değişkenleri ile dinamik stil
- **Komponent Kütüphanesi**: Özelleştirilebilir UI komponentleri

### 5.2. İçerik Yönetimi

- **Şema Tabanlı CMS**: Dinamik içerik şemaları
- **Zengin Metin Editörü**: WYSIWYG içerik düzenleme
- **Medya Kütüphanesi**: Resim ve video yönetimi
- **Tenant Bazlı İçerik İzolasyonu**: Her tenant'ın sadece kendi içeriklerine erişimi

### 5.3. Inline Editing

- **Sayfa Üzerinde Düzenleme**: Canlı sitede içerik düzenleme
- **Taslak ve Yayınlama**: İçerik değişikliklerini önizleme ve yayınlama

### 5.4. Modüler Özellik Yönetimi

- **Feature Flag Sistemi**: Özellik bayrakları ile modül kontrolü
- **Opsiyonel Modüller**:
  - AI içerik üretimi
  - Sosyal medya entegrasyonu
  - Gelişmiş analitik
  - SEO araçları
  - Çoklu dil desteği

## 6. Multi-Tenant Mimarisi

### 6.1. Tenant İzolasyonu

- **Veri İzolasyonu**: Tenant bazlı veri erişimi kontrolü
  - Row-level security
  - Şema bazlı ayrım
  - Tenant ID bazlı filtreleme
- **Özellik İzolasyonu**: Plan bazlı özellik kısıtlamaları
- **Kaynak İzolasyonu**: Tenant başına kaynak limitleri
- **Asset İzolasyonu**: Tenant bazlı medya dosyaları yönetimi
  - S3 bucket/prefix bazlı izolasyon
  - Cloudinary folder bazlı izolasyon

### 6.2. Dinamik Routing

- **Özel Alan Adı Yönlendirme**: Müşteri alan adlarını doğru siteye yönlendirme
- **Subdomain Routing**: `{tenant}.platformadi.com` yapısı
- **Middleware ile Tenant Belirleme**: İstek bazlı tenant tespiti

### 6.3. Tenant Bazlı Konfigürasyon

- **Ortam Değişkenleri**: Tenant ve ortam bazlı değişkenler
- **Konfigürasyon Yönetimi**: Merkezi konfigürasyon servisi
- **Feature Flag Entegrasyonu**: Tenant bazlı özellik bayrakları

## 7. Ödeme ve Faturalandırma

### 7.1. Ödeme İşleme

- **Stripe Entegrasyonu**: Abonelik ve tek seferlik ödemeler
- **PayPal Entegrasyonu**: Alternatif ödeme yöntemi
- **Yerel PSP Entegrasyonları**: Türkiye'deki ödeme sistemleri (iyzico, PayTR)

### 7.2. Sanal POS Entegrasyonu

- **PSP Adaptör Sistemi**: Farklı ödeme sağlayıcıları için ortak arayüz
- **Konfigürasyon Yönetimi**: Müşteri bazlı PSP ayarları
- **Webhook İşleme**: Ödeme bildirimleri ve durum güncellemeleri
- **Test ve Production Modları**: Demo ve gerçek ortam ayrımı

### 7.3. Abonelik Yönetimi

- **Plan Yönetimi**: Farklı özellik seviyeleri
- **Fatura Oluşturma**: Otomatik fatura oluşturma
- **Ödeme Hatırlatıcıları**: Süresi dolan ödemeler için bildirimler

### 7.4. Kullanım Bazlı Faturalandırma

- **Kullanım Ölçümü**: Tenant bazlı kaynak kullanımı izleme
  - API çağrı sayısı
  - Depolama alanı
  - Bandwidth
  - İşlem sayısı
- **Kota Yönetimi**: Kullanım limitlerini aşma durumunda bildirim veya kısıtlama
- **Kullanım Raporları**: Tenant bazlı kullanım raporları

## 8. Deployment ve DevOps

### 8.1. Vercel Deployment

- **Frontend Deployment**: Next.js uygulamaları için Vercel
- **Serverless Functions**: API rotaları için serverless fonksiyonlar
- **Preview Deployments**: PR bazlı önizleme ortamları

### 8.2. Veritabanı ve Servisler

- **Managed Database**: PostgreSQL için Supabase veya Neon
- **MongoDB Atlas**: İçerik veritabanı için
- **Redis Labs**: Önbellek için
- **S3/Cloudinary**: Dosya depolama için

### 8.3. CI/CD Pipeline

- **GitHub Actions**: Otomatik test ve deployment
- **Kalite Kontrol**: Linting, type checking ve test coverage
- **Deployment Stratejisi**: Canary releases ve rollback mekanizmaları

### 8.4. Ortam Yönetimi

- **Development**: Geliştirme ortamı
- **Staging**: Test ortamı
- **Production**: Canlı ortam
- **Demo**: Demo site ortamı
- **Ortam Bazlı Konfigürasyon**: `.env` dosyaları ve ortam değişkenleri yönetimi
- **Tenant Bazlı Ortam Değişkenleri**: Her tenant için özelleştirilmiş konfigürasyon

### 8.5. Yedekleme ve Felaket Kurtarma

- **Düzenli Yedeklemeler**: Tenant bazlı otomatik yedekleme
  - PostgreSQL: pg_dump ile şema bazlı yedekleme
  - MongoDB: Collection bazlı yedekleme
  - Dosya depolama: S3/Cloudinary yedekleme
- **Retention Policy**: Yedekleme saklama süreleri
  - Demo: 7 gün
  - Production: 30 gün
- **Felaket Kurtarma Planı**: Veri kaybı durumunda geri yükleme prosedürleri
- **Point-in-Time Recovery**: Belirli bir zamana geri dönme

## 9. Güvenlik ve Uyumluluk

### 9.1. Güvenlik Önlemleri

- **Authentication**: JWT ve OAuth2 tabanlı kimlik doğrulama
- **Authorization**: RBAC (Role-Based Access Control)
- **API Security**: Rate limiting, CORS, ve input validation
- **Data Encryption**: Hassas verilerin şifrelenmesi

### 9.2. Tenant Bazlı Güvenlik

- **Veri Erişim Kontrolü**: Tenant bazlı erişim kısıtlamaları
- **API Rate Limiting**: Tenant bazlı istek sınırlamaları
  - Tenant başına saniyede/dakikada maksimum istek sayısı
  - Plan bazlı farklı limitler
- **DDoS ve Spam Koruması**: Kötüye kullanım önleme
- **Audit Logging**: Tenant bazlı veri erişim ve değişiklik kayıtları
  - Kim, ne zaman, hangi veriye erişti/değiştirdi
  - Kritik işlemler için detaylı kayıt

### 9.3. Uyumluluk

- **GDPR Uyumluluğu**: Veri işleme ve saklama politikaları
- **PCI-DSS**: Ödeme kartı verilerinin güvenliği
- **Accessibility**: WCAG 2.1 AA uyumluluğu

## 10. İzleme ve Analitik

### 10.1. Performans İzleme

- **Error Tracking**: Sentry ile hata izleme
  - Tenant ID ile etiketlenmiş hatalar
  - Ortam bazlı hata ayrımı
- **Performance Monitoring**: New Relic veya Datadog
- **Log Management**: ELK Stack veya Papertrail
  - Tenant bazlı log filtreleme
  - Structured logging
  - Log retention policy

### 10.2. Kullanıcı Analitikleri

- **Google Analytics**: Ziyaretçi davranışları
- **Custom Events**: Özel olay izleme
- **Conversion Tracking**: Dönüşüm takibi
- **Tenant Bazlı Analitik**: Her tenant için ayrı analitik verileri

### 10.3. Observability

- **Distributed Tracing**: OpenTelemetry ile dağıtık izleme
  - Tenant ID ile etiketlenmiş trace'ler
- **Metrics Collection**: Prometheus ile metrik toplama
  - Tenant bazlı metrikler
  - Kaynak kullanımı
  - API performansı
- **Alerting**: Tenant bazlı uyarı sistemi
  - Anormal kullanım
  - Performans düşüşleri
  - Hata oranları

## 11. Kritik Eksikler ve Çözüm Önerileri

### 11.1. Tenant Lifecycle Operasyonları

- **Detaylı Onboarding Süreci**:
  - Otomatik hoş geldin ve kurulum e-postaları şablonları
  - Adım adım onboarding checklist ve ilerleme takibi
  - Trial aktivasyon ve doğrulama süreçleri
  - Müşteri success ekibi için dashboard ve notifikasyonlar
- **Trial → Paid Geçiş Yönetimi**:
  - Trial bitiş hatırlatmaları (7 gün, 3 gün, 1 gün kala)
  - Ödeme bilgisi toplama akışı ve güvenli saklama
  - Otomatik dönüşüm veya manuel onay seçenekleri
  - Dönüşüm metriklerinin izlenmesi ve iyileştirme
- **Offboarding Prosedürleri**:
  - İptal nedeni toplama ve exit survey
  - Veri silme/anonimleştirme için net SLA (30 gün)
  - Arşivleme politikaları ve yasal saklama süreleri
  - Win-back kampanyaları için eski müşteri takibi

### 11.2. Provisioning Otomasyonu

- **Tam Otomatik Akış**:
  - GitHub template repository klonlama
  - Vercel/serverless otomatik deployment
  - DNS kayıtları oluşturma (Route53/Cloudflare API)
  - Demo veri seti yükleme ve tenant konfigürasyonu
  - Müşteriye bildirim ve erişim bilgileri gönderimi
- **Idempotency Garantisi**:
  - Unique request ID ile işlem tekrarını önleme
  - İşlem durumu izleme ve yarım kalan işlemleri tespit
  - Aynı tenant için paralel provisioning engelleme
- **Rollback Stratejisi**:
  - Her adımda hata yakalama ve logging
  - Başarısız adımları geri alma mekanizması
  - Yarım kalan kaynakları temizleme

### 11.3. Asenkron İşlem Yönetimi

- **Job Queue Sistemi**:
  - Redis + BullMQ implementasyonu
  - Öncelikli kuyruklar (high/medium/low)
  - Scheduled jobs için cron-like yapılandırma
  - İşlem durumu izleme ve dashboard
- **Retry Mekanizması**:
  - Exponential backoff algoritması
  - Maksimum retry sayısı ve timeout ayarları
  - İşlem türüne göre özelleştirilebilir retry politikaları
- **Dead-Letter Queue**:
  - Başarısız işlemlerin ayrı bir kuyruğa taşınması
  - Manual müdahale için notifikasyonlar
  - Root cause analizi ve raporlama

### 11.4. Webhook ve İdempotency

- **Idempotency Keys**:
  - Webhook payload'ından unique ID çıkarma
  - X-Idempotency-Key header desteği
  - Zaman bazlı idempotency penceresi (15-30 dakika)
- **Deduplication Store**:
  - Redis SET ile işlenmiş webhook ID'leri saklama
  - TTL bazlı otomatik temizleme
  - Yüksek performanslı lookup için optimizasyon
- **Retry Stratejisi**:
  - Webhook gönderimi için exponential backoff
  - Başarısız webhook'lar için dashboard ve manuel tetikleme
  - Webhook endpoint sağlık kontrolü ve uyarılar

### 11.5. Secrets Management

- **Güvenli Depolama**:
  - HashiCorp Vault veya AWS Secrets Manager
  - Encryption-at-rest ve encryption-in-transit
  - Tenant bazlı secret izolasyonu
- **Otomatik Rotation**:
  - API anahtarları için 90 günlük rotation
  - Database credentials için 30 günlük rotation
  - Zero-downtime rotation stratejisi
- **Erişim Kontrolü**:
  - Role-based access control (RBAC)
  - Audit logging ve secret erişim kayıtları
  - Just-in-time access ve approval workflow

### 11.6. Kullanım/Kota Metrikleri

- **Faturalandırılabilir Metrikler**:
  - API çağrı sayısı ve rate (endpoint bazlı)
  - Depolama alanı kullanımı (GB/TB)
  - Bandwidth kullanımı (GB)
  - Özel işlemler (AI işleme, video dönüştürme)
- **Raporlama Pipeline**:
  - Real-time metrik toplama (15 dakikalık aralıklarla)
  - Günlük/haftalık/aylık raporlar
  - Stripe Billing veya kendi faturalama sistemine entegrasyon
- **Kota Aşımı Yönetimi**:
  - %80, %90, %100 kullanım uyarıları
  - Soft ve hard limit uygulamaları
  - Otomatik upgrade önerileri veya ek ücretlendirme

### 11.7. SLA ve İş Sürekliliği

- **SLA Tanımları**:
  - Uptime hedefi: %99.9 (aylık)
  - API yanıt süresi: %95 < 300ms
  - Support yanıt süresi: 4 saat (iş saatleri)
- **Destek Seviyeleri**:
  - Tier-1: İlk yanıt ve basit sorunlar
  - Tier-2: Teknik sorunlar ve konfigürasyon
  - Tier-3: Altyapı ve kritik hatalar
  - Eskalasyon zinciri ve SLA'lar
- **On-call Prosedürleri**:
  - 7/24 nöbet sistemi ve rotasyon
  - PagerDuty entegrasyonu
  - Incident yanıt playbook'ları
  - Post-mortem ve root cause analizi

### 11.8. Test Stratejisi

- **Test Katmanları**:
  - Unit tests: %80+ coverage
  - Integration tests: Kritik akışlar
  - E2E tests: Temel kullanıcı yolculukları
  - Contract tests: API ve webhook'lar
  - Load tests: Normal ve peak yük
- **Multi-tenant Test**:
  - Tenant izolasyonu penetrasyon testleri
  - Cross-tenant veri sızıntısı testleri
  - Tenant bazlı performans testleri
- **CI Entegrasyonu**:
  - Her PR için otomatik test
  - Nightly regression testleri
  - Periyodik güvenlik taramaları

### 11.9. Disaster Recovery

- **RTO ve RPO Hedefleri**:
  - Recovery Time Objective: 1 saat
  - Recovery Point Objective: 15 dakika
- **DR Tatbikatları**:
  - Aylık geri yükleme testleri
  - Çeyreklik tam DR senaryosu
  - Belgelenmiş prosedürler ve checklist
- **Failover Stratejisi**:
  - Multi-region deployment
  - Otomatik veya manuel failover
  - Veri replikasyonu ve senkronizasyon

### 11.10. Maliyet İzleme

- **Cloud Cost Alerts**:
  - Günlük/haftalık bütçe izleme
  - Anormal artış tespiti ve uyarılar
  - Forecast ve trend analizi
- **Tenant-level Attribution**:
  - Tenant bazlı maliyet dağılımı
  - Kârlılık analizi ve break-even noktası
  - Yüksek maliyetli tenant'ların tespiti
- **Auto-throttling**:
  - Kota aşımında otomatik kaynak kısıtlama
  - Düşük öncelikli işlemleri erteleme
  - Kritik olmayan servisleri degrade etme

## 12. Uygulama Aşamaları ve MVP Önceliklendirme

### Aşama 1: Temel Altyapı ve MVP (0-6 hafta)

- Temel veritabanı modeli ve multi-tenant mimarisi
- Tenant yaşam döngüsü yönetimi (basit onboarding)
- Marketplace ana sayfası ve demo site listeleme
- Basit bir e-ticaret demo şablonu
- Kullanıcı kaydı ve giriş sistemi
- Basit yönetim paneli
- Provisioning otomasyonu (ilk versiyon)
- Tenant bazlı logging ve izleme

### Aşama 2: Özelleştirme ve Yönetim (6-12 hafta)

- Tema özelleştirme sistemi
- İçerik yönetimi ve tenant bazlı içerik izolasyonu
- Domain yönetimi
- Ek demo şablonları (portfolyo, blog)
- Gelişmiş yönetim paneli
- Job queue sistemi (Redis + BullMQ)
- Feature flag sistemi
- Tenant bazlı konfigürasyon yönetimi
- Webhook idempotency implementasyonu

### Aşama 3: E-ticaret ve Ödeme (12-18 hafta)

- Gelişmiş e-ticaret özellikleri
- Stripe ve PayPal entegrasyonu
- Yerel PSP entegrasyonları
- Abonelik yönetimi
- Fatura oluşturma
- Kullanım bazlı faturalandırma
- Demo ve production ödeme modu ayrımı
- Secrets management ve güvenlik iyileştirmeleri
- 2FA ve SSO entegrasyonu

### Aşama 4: Ölçeklendirme ve Optimizasyon (18-24 hafta)

- Performans optimizasyonu
- Analitik ve raporlama
- Gelişmiş güvenlik önlemleri
- API ve webhook sistemi
- Marketplace için SEO optimizasyonu
- Tenant bazlı yedekleme ve geri yükleme
- Ölçeklenebilirlik iyileştirmeleri
- Disaster recovery testleri ve prosedürleri
- Maliyet izleme ve optimizasyon
- SLA monitoring ve alerting

### Hemen Atılacak Eylemler (Bugün)

1. **Provisioning Playbook Oluşturma**: Demo site oluşturma sürecinin adım adım dokümantasyonu ve otomatizasyonu için plan
2. **Webhook Idempotency PoC**: BullMQ + Redis deduplication store ile webhook idempotency için küçük bir proof of concept
3. **Secrets Rotation Planı**: Hangi secret'ların ne sıklıkta değiştirileceği, kimin onaylayacağı ve Vault/AWS Secrets Manager kurulumu için plan

### Risk Yönetimi

- **Tenant İzolasyonu Riskleri**: Veri sızıntısı olasılığını azaltmak için row-level security ve şema bazlı izolasyon testleri
- **PSP Hesap Blokajı Riskleri**: Yedek ödeme yöntemleri ve chargeback yönetimi için prosedürler
- **Maliyet Kontrolü Riskleri**: Tenant başına maliyet limitleri ve bütçe uyarı sistemi

### To-dos

- [ ] Proje yapısını ve temel konfigürasyonu oluştur
- [ ] Veritabanı şemasını ve multi-tenant mimarisini tasarla
- [ ] Tenant yaşam döngüsü yönetim sistemini oluştur
- [ ] Onboarding süreci ve e-posta şablonları
- [ ] Trial → paid dönüşüm akışı
- [ ] Offboarding ve veri silme prosedürleri
- [ ] Kimlik doğrulama ve yetkilendirme sistemini kur
- [ ] Multi-tenant yönetim servisini oluştur
- [ ] Tenant bazlı logging ve izleme sistemini kur
- [ ] Demo site pazaryeri frontend'ini geliştir
- [ ] Yönetim paneli arayüzünü oluştur
- [ ] Demo site şablon sistemini geliştir
- [ ] E-ticaret demo şablonunu oluştur
- [ ] Tema motoru ve özelleştirme sistemini geliştir
- [ ] Feature flag sistemini entegre et
- [ ] Tenant bazlı içerik izolasyonunu uygula
- [ ] Ödeme sistemleri entegrasyonunu gerçekleştir
- [ ] Stripe ve PayPal entegrasyonu
- [ ] Yerel PSP adaptör sistemi
- [ ] Webhook idempotency implementasyonu
- [ ] Kullanım ölçümü ve kota yönetimini uygula
- [ ] Metrik toplama pipeline
- [ ] Kota aşımı uyarıları ve kısıtlamalar
- [ ] Job queue sistemi implementasyonu
- [ ] Redis + BullMQ kurulumu
- [ ] Retry ve dead-letter queue mekanizması
- [ ] Secrets management sistemi kurulumu
- [ ] Vault veya AWS Secrets Manager entegrasyonu
- [ ] Secret rotation planı
- [ ] Tenant bazlı yedekleme ve geri yükleme sistemini kur
- [ ] Otomatik yedekleme pipeline
- [ ] DR test prosedürleri
- [ ] Vercel ve serverless deployment yapılandırmasını oluştur
- [ ] Provisioning otomasyonu
- [ ] Rollback stratejisi
- [ ] Demo ve production ortam ayrımını konfigüre et
- [ ] Tenant bazlı API rate limiting sistemini uygula
- [ ] Veri erişim denetimi ve audit logging sistemini kur
- [ ] SLA monitoring ve alerting sistemini kur
- [ ] Maliyet izleme ve tenant-level attribution