# 🌐 Hosting Yönetim Sistemi - Teknik Dokümantasyon

**Tarih:** 2025-12-08  
**Versiyon:** 1.0

---

## 📋 Genel Bakış

Bu sistem, süper admin panelinden kullanıcıların satın aldığı web sitelerinin hosting bilgilerini yönetmek için tasarlanmıştır. Kullanıcılar kendi hosting sağlayıcılarını (cPanel, Plesk, vb.) kullanabilir veya platform hosting'ini tercih edebilirler.

---

## 🏗️ Mimari Tasarım

### Hosting Türleri

```typescript
enum HostingType {
  SHARED       // Platform tarafından sağlanan shared hosting
  DEDICATED    // Platform tarafından sağlanan dedicated server
  CUSTOM       // Kullanıcının kendi hosting'i (cPanel/Plesk)
}

enum HostingProvider {
  PLATFORM     // Bizim hosting
  CPANEL       // cPanel hosting
  PLESK        // Plesk hosting
  DIRECTADMIN  // DirectAdmin
  CUSTOM       // Diğer
}
```

### Database Schema Güncellemeleri

```prisma
model Site {
  // ... mevcut alanlar
  
  // Hosting Bilgileri
  hostingType         HostingType     @default(SHARED)
  hostingProvider     HostingProvider @default(PLATFORM)
  hostingAccountId    String?         // cPanel/Plesk account ID
  
  // Hosting Credentials (ENCRYPTED)
  hostingCredentials  Json?           // { username, password, apiKey, etc }
  
  // Server Bilgileri
  serverId            String?
  serverIp            String?
  serverHostname      String?
  
  // FTP/SSH Bilgileri
  ftpHost             String?
  ftpPort             Int?            @default(21)
  ftpUsername         String?
  ftpPassword         String?         // ENCRYPTED
  
  // Database Bilgileri (Müşteri DB)
  dbHost              String?
  dbPort              Int?            @default(3306)
  dbName              String?
  dbUsername          String?
  dbPassword          String?         // ENCRYPTED
  
  // Deployment Bilgileri
  deploymentPath      String?         // /home/user/public_html
  deploymentUrl       String?         // https://example.com
  
  // Relations
  hostingConfig       HostingConfiguration?
}

model HostingConfiguration {
  id                  String   @id @default(cuid())
  siteId              String   @unique
  
  // cPanel/Plesk Specific
  controlPanelUrl     String?  // https://cpanel.example.com:2083
  controlPanelUser    String?
  controlPanelPass    String?  // ENCRYPTED
  apiToken            String?  // ENCRYPTED
  
  // SSL Bilgileri
  sslEnabled          Boolean  @default(false)
  sslProvider         String?  // Let's Encrypt, Custom, etc
  sslExpiryDate       DateTime?
  
  // Backup Bilgileri
  backupEnabled       Boolean  @default(false)
  backupFrequency     String?  // daily, weekly, monthly
  lastBackupDate      DateTime?
  backupLocation      String?
  
  // Resource Limits
  diskQuota           Float?   // GB
  diskUsed            Float?   // GB
  bandwidthQuota      Float?   // GB/month
  bandwidthUsed       Float?   // GB
  
  // Metadata
  createdAt           DateTime @default(now())
  updatedAt           DateTime @updatedAt
  
  // Relations
  site                Site     @relation(fields: [siteId], references: [id], onDelete: Cascade)
}
```

---

## 🔐 Güvenlik

### Credential Encryption

Tüm hassas bilgiler (şifreler, API keys) encryption service ile şifrelenir:

```typescript
import { encryptionService } from '../services/encryptionService';

// Şifreleme
const encryptedPassword = encryptionService.encrypt(password);

// Şifre çözme
const decryptedPassword = encryptionService.decrypt(encryptedPassword);
```

---

## 📡 API Endpoints

### Hosting Yönetimi

```typescript
// Hosting bilgilerini getir
GET /api/v1/admin/sites/:id/hosting

// Hosting bilgilerini güncelle
PUT /api/v1/admin/sites/:id/hosting

// Hosting bağlantısını test et
POST /api/v1/admin/sites/:id/hosting/test-connection

// Site'ı deploy et
POST /api/v1/admin/sites/:id/hosting/deploy

// Backup oluştur
POST /api/v1/admin/sites/:id/hosting/backup

// Backup'ları listele
GET /api/v1/admin/sites/:id/hosting/backups

// Resource kullanımını getir
GET /api/v1/admin/sites/:id/hosting/resources
```

---

## 🎯 Kullanım Senaryoları

### Senaryo 1: Platform Hosting (Varsayılan)

Kullanıcı site satın alır, platform otomatik olarak hosting sağlar.

```typescript
// Site oluşturulduğunda
{
  hostingType: "SHARED",
  hostingProvider: "PLATFORM",
  deploymentUrl: "https://mysite.demosaas.com",
  // Otomatik atanır
}
```

### Senaryo 2: cPanel Hosting

Kullanıcı kendi cPanel hosting'ini kullanmak ister.

```typescript
// Admin panel'den güncelleme
PUT /api/v1/admin/sites/:id/hosting
{
  hostingType: "CUSTOM",
  hostingProvider: "CPANEL",
  controlPanelUrl: "https://cpanel.example.com:2083",
  controlPanelUser: "username",
  controlPanelPass: "password",  // Şifrelenecek
  ftpHost: "ftp.example.com",
  ftpUsername: "ftpuser",
  ftpPassword: "ftppass",  // Şifrelenecek
  deploymentPath: "/home/username/public_html"
}
```

### Senaryo 3: Plesk Hosting

```typescript
PUT /api/v1/admin/sites/:id/hosting
{
  hostingType: "CUSTOM",
  hostingProvider: "PLESK",
  controlPanelUrl: "https://plesk.example.com:8443",
  apiToken: "plesk-api-token",  // Şifrelenecek
  serverIp: "192.168.1.100",
  deploymentPath: "/var/www/vhosts/example.com/httpdocs"
}
```

---

## 🚀 Deployment Flow

### Platform Hosting

```
1. Site satın alınır
2. Nginx config otomatik oluşturulur
3. Subdomain atanır (mysite.demosaas.com)
4. Template dosyaları kopyalanır
5. Database oluşturulur
6. Site aktif olur
```

### Custom Hosting (cPanel/Plesk)

```
1. Admin hosting bilgilerini girer
2. Sistem bağlantıyı test eder
3. FTP ile dosyalar yüklenir
4. Database oluşturulur (cPanel API)
5. DNS ayarları yapılır
6. SSL kurulumu (Let's Encrypt)
7. Site aktif olur
```

---

## 🔌 cPanel API Entegrasyonu

### cPanel API v2 Kullanımı

```typescript
// cPanel API client
class CpanelClient {
  async createAccount(params: {
    username: string;
    domain: string;
    plan: string;
  }) {
    // WHM API: createacct
  }
  
  async createDatabase(params: {
    dbname: string;
    dbuser: string;
    dbpass: string;
  }) {
    // UAPI: Mysql::create_database
  }
  
  async uploadFiles(params: {
    localPath: string;
    remotePath: string;
  }) {
    // FTP upload
  }
  
  async installSSL(domain: string) {
    // AutoSSL API
  }
}
```

---

## 🔌 Plesk API Entegrasyonu

### Plesk XML API

```typescript
class PleskClient {
  async createSite(params: {
    name: string;
    ip: string;
  }) {
    // Plesk XML API: webspace.add
  }
  
  async createDatabase(params: {
    name: string;
    type: 'mysql' | 'postgresql';
  }) {
    // Plesk XML API: database.add
  }
  
  async deployFiles(params: {
    files: string[];
    path: string;
  }) {
    // FTP/SFTP upload
  }
}
```

---

## 📊 Admin Panel UI

### Hosting Yönetim Sayfası

```
/dashboard/sites/[id]/hosting

Tabs:
1. Genel Bilgiler
   - Hosting türü
   - Sağlayıcı
   - Durum
   - Deployment URL

2. Bağlantı Bilgileri
   - Control Panel URL
   - FTP bilgileri
   - Database bilgileri
   - SSH bilgileri

3. Resource Kullanımı
   - Disk kullanımı
   - Bandwidth kullanımı
   - Grafikler

4. Backup Yönetimi
   - Backup listesi
   - Yeni backup oluştur
   - Restore işlemleri

5. Deployment
   - Deploy butonu
   - Deployment geçmişi
   - Log görüntüleme
```

---

## 🎨 Örnek Admin Panel Görünümü

```
┌─────────────────────────────────────────────────────┐
│ Site: My E-commerce Store                          │
│ ─────────────────────────────────────────────────  │
│                                                     │
│ [Genel] [Bağlantı] [Resources] [Backup] [Deploy]  │
│                                                     │
│ Hosting Bilgileri                                  │
│ ─────────────────                                  │
│ Hosting Türü:     Custom (cPanel)                  │
│ Sağlayıcı:        cPanel                           │
│ Durum:            ✅ Aktif                         │
│ Deployment URL:   https://mystore.com              │
│                                                     │
│ Control Panel                                      │
│ ─────────────────                                  │
│ URL:              https://cpanel.myhost.com:2083   │
│ Kullanıcı:        myuser                           │
│ Şifre:            ••••••••  [Göster] [Test Et]     │
│                                                     │
│ FTP Bilgileri                                      │
│ ─────────────────                                  │
│ Host:             ftp.myhost.com                   │
│ Port:             21                               │
│ Kullanıcı:        ftpuser                          │
│ Şifre:            ••••••••  [Göster]               │
│ Path:             /home/myuser/public_html         │
│                                                     │
│ Database                                           │
│ ─────────────────                                  │
│ Host:             localhost                        │
│ Database:         myuser_db                        │
│ Kullanıcı:        myuser_dbuser                    │
│ Şifre:            ••••••••  [Göster]               │
│                                                     │
│ [Kaydet] [Test Connection] [Deploy Now]           │
└─────────────────────────────────────────────────────┘
```

---

## 🔄 Deployment Process

### Platform Hosting Deployment

```typescript
async function deployToPlatformHosting(siteId: string) {
  // 1. Template dosyalarını kopyala
  await copyTemplateFiles(siteId);
  
  // 2. Nginx config oluştur
  await createNginxConfig(siteId);
  
  // 3. Database oluştur
  await createDatabase(siteId);
  
  // 4. Environment variables ayarla
  await setupEnvironment(siteId);
  
  // 5. Nginx reload
  await reloadNginx();
  
  // 6. Site durumunu güncelle
  await updateSiteStatus(siteId, 'ACTIVE');
}
```

### Custom Hosting Deployment

```typescript
async function deployToCustomHosting(siteId: string) {
  const site = await getSiteWithHosting(siteId);
  
  // 1. Bağlantıyı test et
  await testConnection(site.hostingConfig);
  
  // 2. Template dosyalarını hazırla
  const files = await prepareTemplateFiles(siteId);
  
  // 3. FTP ile yükle
  await uploadViaFTP(files, site.hostingConfig);
  
  // 4. cPanel/Plesk API ile database oluştur
  if (site.hostingProvider === 'CPANEL') {
    await cpanelClient.createDatabase({
      dbname: site.dbName,
      dbuser: site.dbUsername,
      dbpass: site.dbPassword
    });
  }
  
  // 5. SSL kurulumu
  await installSSL(site);
  
  // 6. Deployment kaydı oluştur
  await createDeploymentRecord(siteId);
}
```

---

## 📈 Monitoring ve Raporlama

### Resource Monitoring

```typescript
// Disk kullanımı
GET /api/v1/admin/sites/:id/hosting/resources/disk

Response:
{
  quota: 10240,      // MB
  used: 2048,        // MB
  available: 8192,   // MB
  percentage: 20
}

// Bandwidth kullanımı
GET /api/v1/admin/sites/:id/hosting/resources/bandwidth

Response:
{
  quota: 102400,     // MB/month
  used: 15360,       // MB
  available: 87040,  // MB
  percentage: 15,
  resetDate: "2025-01-01"
}
```

---

## 🔔 Bildirimler

### Email Notifications

```typescript
// Deployment başarılı
Subject: Site Deployment Başarılı - {siteName}
Body: Siteniz başarıyla deploy edildi: {deploymentUrl}

// Disk dolmak üzere
Subject: Disk Alanı Uyarısı - {siteName}
Body: Disk kullanımınız %80'e ulaştı. Lütfen kontrol edin.

// Backup başarılı
Subject: Backup Oluşturuldu - {siteName}
Body: Sitenizin yedeği başarıyla alındı.

// SSL süresi dolmak üzere
Subject: SSL Sertifikası Yenilenecek - {siteName}
Body: SSL sertifikanız 30 gün içinde sona erecek.
```

---

## 🧪 Test Senaryoları

### 1. Platform Hosting Testi

```bash
# Site oluştur
POST /api/v1/sites
{
  "name": "Test Store",
  "templateId": "ecommerce-template-id",
  "environment": "PRODUCTION"
}

# Otomatik deployment kontrol et
GET /api/v1/sites/:id

# Site erişilebilir mi?
curl https://test-store.demosaas.com
```

### 2. cPanel Hosting Testi

```bash
# Hosting bilgilerini ekle
PUT /api/v1/admin/sites/:id/hosting
{
  "hostingProvider": "CPANEL",
  "controlPanelUrl": "https://cpanel.test.com:2083",
  "controlPanelUser": "testuser",
  "controlPanelPass": "testpass"
}

# Bağlantıyı test et
POST /api/v1/admin/sites/:id/hosting/test-connection

# Deploy et
POST /api/v1/admin/sites/:id/hosting/deploy
```

---

## 📝 Yapılacaklar Listesi

### Yüksek Öncelik
- [ ] HostingConfiguration model migration
- [ ] Hosting management API endpoints
- [ ] cPanel API client
- [ ] Plesk API client
- [ ] FTP deployment service
- [ ] Admin panel hosting UI

### Orta Öncelik
- [ ] Resource monitoring
- [ ] Backup management
- [ ] SSL automation
- [ ] Deployment logs
- [ ] Email notifications

### Düşük Öncelik
- [ ] DirectAdmin support
- [ ] Custom hosting providers
- [ ] Advanced monitoring
- [ ] Cost tracking
- [ ] Usage analytics

---

**Hazırlayan:** AI Assistant  
**Durum:** Tasarım Tamamlandı  
**Sonraki Adım:** Implementation
