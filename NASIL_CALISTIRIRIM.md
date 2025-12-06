# 🚀 Multi-Tenant Demo Website SaaS - Çalıştırma Rehberi

Bu rehber, projeyi yerel geliştirme ortamında nasıl çalıştıracağınızı adım adım açıklar.

## 📋 Ön Gereksinimler

Sisteminizde aşağıdaki yazılımların yüklü olduğundan emin olun:

- ✅ **Node.js 18+** (Kurulu: `node --version` ile kontrol edin)
- ✅ **pnpm** (Kurulu değilse: `npm install -g pnpm`)
- ✅ **Docker Desktop** (Veritabanları için gerekli)
- ✅ **Git** (Proje klonlama için)

## 🔧 Kurulum Adımları

### 1️⃣ Bağımlılıkları Yükleyin

Proje kök dizininde şu komutu çalıştırın:

```bash
pnpm install
```

Bu komut tüm workspace'lerdeki (apps/*, packages/*) bağımlılıkları yükleyecektir.

### 2️⃣ Environment Variables Ayarlayın

`.env` dosyası zaten mevcut. Ancak bazı değişkenlerin doğru ayarlandığından emin olun:

```bash
# .env dosyasını kontrol edin
cat .env
```

**Önemli**: Aşağıdaki değişkenlerin mutlaka dolu olması gerekiyor:

```env
# Database (Docker ile otomatik çalışacak)
DATABASE_URL=postgresql://postgres:postgres@localhost:5434/demo_saas
MONGODB_URI=mongodb://root:root@localhost:27017/demo_saas_content?authSource=admin

# Redis
REDIS_URL=redis://localhost:6379

# Authentication (Geliştirme için basit değerler)
JWT_SECRET=dev_jwt_secret_key_change_in_production
COOKIE_SECRET=dev_cookie_secret_key_change_in_production

# API ve App URL'leri
API_URL=http://localhost:4000
APP_URL=http://localhost:3000
```

Eğer `.env` dosyası eksikse veya hatalıysa:

```bash
cp .env.example .env
# Sonra yukarıdaki değerleri .env dosyasına ekleyin
```

### 3️⃣ Veritabanlarını Başlatın

Docker Compose ile tüm servisleri (PostgreSQL, MongoDB, Redis, Elasticsearch) başlatın:

```bash
docker-compose up -d
```

Servislerin çalıştığını kontrol edin:

```bash
docker-compose ps
```

Şu servisleri görmelisiniz:
- ✅ `demo_saas_postgres` (Port: 5434)
- ✅ `demo_saas_mongodb` (Port: 27017)
- ✅ `demo_saas_redis` (Port: 6379)
- ✅ `demo_saas_elasticsearch` (Port: 9200)

### 4️⃣ Veritabanı Migration ve Seed (Opsiyonel)

Eğer veritabanı migration scriptleri varsa:

```bash
# Migration'ları çalıştır
pnpm db:migrate

# Seed data ekle
pnpm db:seed
```

**Not**: Bu komutlar `packages/database` içinde tanımlı olmalıdır. Eğer hata alırsanız, bu adımı atlayabilirsiniz.

### 5️⃣ Geliştirme Sunucusunu Başlatın

Tüm uygulamaları (Marketplace, Admin, API) aynı anda başlatın:

```bash
pnpm dev --concurrency 15
```

**Not**: `--concurrency 15` parametresi, Turbo'nun aynı anda 15 task çalıştırmasına izin verir (11 persistent task olduğu için gerekli).

### 6️⃣ Uygulamalara Erişin

Sunucular başladıktan sonra şu adreslere erişebilirsiniz:

- 🌐 **Marketplace (Frontend)**: http://localhost:3000
- 🔧 **Admin Panel**: http://localhost:3001
- 🔌 **API Backend**: http://localhost:4000

## 🎯 Alternatif: Tek Tek Çalıştırma

Eğer tüm uygulamaları aynı anda değil de tek tek çalıştırmak isterseniz:

### Sadece Marketplace:
```bash
pnpm --filter @demo-saas/marketplace dev
```

### Sadece Admin:
```bash
pnpm --filter @demo-saas/admin dev
```

### Sadece API:
```bash
pnpm --filter @demo-saas/api dev
```

## 🐛 Sorun Giderme

### Problem 1: API Başlamıyor - "Invalid environment variables"

**Çözüm**: `.env` dosyasında eksik değişkenler var. Yukarıdaki "Environment Variables" bölümündeki tüm değişkenlerin dolu olduğundan emin olun.

```bash
# .env dosyasını düzenleyin
nano .env
# veya
code .env
```

### Problem 2: Docker Servisleri Başlamıyor

**Çözüm**: Docker Desktop'ın çalıştığından emin olun:

```bash
# Docker durumunu kontrol edin
docker ps

# Servisleri yeniden başlatın
docker-compose down
docker-compose up -d
```

### Problem 3: Port Zaten Kullanımda

**Çözüm**: Eğer 3000, 3001, 4000 portları kullanımdaysa:

```bash
# Portları kullanan işlemleri bulun
lsof -i :3000
lsof -i :3001
lsof -i :4000

# İşlemi sonlandırın (PID'yi yukarıdaki komuttan alın)
kill -9 <PID>
```

### Problem 4: pnpm Bulunamıyor

**Çözüm**: pnpm'i global olarak yükleyin:

```bash
npm install -g pnpm
```

### Problem 5: Turbo Concurrency Hatası

**Çözüm**: `--concurrency` parametresini artırın:

```bash
pnpm dev --concurrency 20
```

## 📦 Proje Yapısı

```
demo-website-saas/
├── apps/
│   ├── admin/         # Yönetim paneli (Next.js) - Port 3001
│   ├── marketplace/   # Demo site pazaryeri (Next.js) - Port 3000
│   └── api/           # Backend API (Express) - Port 4000
├── packages/
│   ├── ui/            # Ortak UI komponentleri
│   ├── database/      # Veritabanı modelleri
│   ├── config/        # Konfigürasyon yönetimi
│   └── themes/        # Demo site temaları
├── templates/         # Demo site şablonları
├── docker-compose.yml # Docker servisleri
├── .env              # Environment variables
└── turbo.json        # Turbo konfigürasyonu
```

## 🛠️ Kullanışlı Komutlar

```bash
# Tüm uygulamaları build et
pnpm build

# Linting çalıştır
pnpm lint

# Testleri çalıştır
pnpm test

# Kod formatla
pnpm format

# Docker loglarını görüntüle
docker-compose logs -f

# Docker servislerini durdur
docker-compose down

# Docker servislerini tamamen temizle (volumes dahil)
docker-compose down -v
```

## 📚 Ek Kaynaklar

- **Ana Plan**: `.cursor/plans/multi-tenant-demo-website-saas.plan.md`
- **Frontend Plan**: `.cursor/plans/frontend-marketplace-development.plan.md`
- **README**: `README.md`

## 🎉 Başarılı Kurulum Kontrolü

Eğer şu adımları tamamladıysanız, kurulum başarılı demektir:

- ✅ Docker servisleri çalışıyor (`docker-compose ps`)
- ✅ Marketplace açılıyor (http://localhost:3000)
- ✅ Admin panel açılıyor (http://localhost:3001)
- ✅ API yanıt veriyor (http://localhost:4000/health veya benzeri endpoint)

## 💡 İpuçları

1. **İlk Çalıştırma**: İlk kez çalıştırırken build süreleri uzun olabilir (5-10 dakika).
2. **Hot Reload**: Kod değişiklikleriniz otomatik olarak yansıyacaktır.
3. **Terminal**: Her uygulama için ayrı terminal açmak isterseniz yukarıdaki "Tek Tek Çalıştırma" bölümünü kullanın.
4. **Veritabanı**: PostgreSQL'e bağlanmak için: `psql -h localhost -p 5434 -U postgres -d demo_saas`

---

**Hazırlayan**: AI Assistant  
**Tarih**: 2025-12-04  
**Versiyon**: 1.0
