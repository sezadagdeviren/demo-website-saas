# Provisioning & Docker Orchestration Guide

Bu kılavuz, yerel geliştirme ortamında Cloudflare üzerinden domain tanımlama, web sitesi şablonu edinme ve Docker konteynerlerini otomatik olarak ayağa kaldırma süreçlerini açıklamaktadır.

## 1. Cloudflare ile Domain Tanımlama (Local & API)

Platform, müşterilerin domainlerini Cloudflare DNS üzerinde yönetmek için `cloudflareClient.ts` servisini kullanır.

### Kurulum Adımları
- **Cloudflare API Token**: Cloudflare dashboard üzerinden bir API token oluşturun ve `.env` dosyasına `CLOUDFLARE_API_TOKEN` değerini ekleyin.
- **DNS Otomasyonu**: `provisioningService.ts` içerisinde `CLOUDFLARE_API_TOKEN` mevcutsa, sistem otomatik olarak A kaydı oluşturur.
- **Yerel Simülasyon**: Yerel testler için `PLATFORM_IP=127.0.0.1` olarak set edildiğinde, DNS kayıtları bu IP'ye yönlendirilir. Gerçek bir domain yönlendirmesi için `/etc/hosts` dosyanızda domaini platform IP'sine (veya 127.0.0.1) eşlemelisiniz.

```bash
# Örnek /etc/hosts mapping
127.0.0.1  api.localhost
127.0.0.1  docker-tenant-test.com
```

## 2. Web Sitesi Şablonu (Template) Edinme

Platformdaki web siteleri, `packages/database` içerisindeki `Template` modeline dayanır.

### Şablon Süreci
1. **Veritabanı Kaydı**: Her şablonun bir ID'si (`template_landing`, `template_ecommerce` vb.) ve bir Docker imajı (varsayılan: `nginx:alpine`) vardır.
2. **Data Mapping**: `provisioningService.ts` içindeki `processDomainAndHosting` metodu, seçilen şablona göre doğru portu ve imajı belirler.
3. **Demo Verisi**: Provisioning sırasında `loadDemoData` fonksiyonu, şablona ait varsayılan içerikleri (banner, ürünler vb.) tenant veritabanına kopyalar.

## 3. Docker Konteyner Tanımlama & Orchestration

Sistem artık üç parçalı bir Docker yapısı kullanmaktadır:
- `docker-compose.yml`: Ortak veritabanları (PostgreSQL, MongoDB vb.)
- `docker-compose.local.yml`: Yerel geliştirme ayarları ve Traefik dashboard.
- `docker-compose.prod.yml`: Üretim ortamı (VDS) ayarları.

### Yerel Test ve Cloudflare Tunnel
Yerel sistemde gerçek bir domaininiz olmasa bile sistemi test etmek için:
```bash
./manage.sh local
```
Bu komut Docker'ı ayağa kaldırır ve bir **Cloudflare Quick Tunnel** başlatır. Size verilen `xxx.trycloudflare.com` URL'si üzerinden platforma dışarıdan erişebilir ve tüm Traefik yönlendirmelerini (multi-tenancy) test edebilirsiniz.

### Konteyner Yapısı (Gelişmiş)
```mermaid
graph TD
    User([User]) -->|xxx.trycloudflare.com| Tunnel[Cloudflare Tunnel]
    Tunnel -->|Local Port 80| Traefik[Traefik Proxy]
    Traefik -->|Host Label Routing| API[Platform API]
    Traefik -->|Host Label Routing| Tenant[Tenant Website]
```

## 4. Akış Özeti (Flow)
1. **Müşteri Siparişi**: `paytrPaymentService` üzerinden ödeme tamamlanır.
2. **Site Kaydı**: Veritabanında `Site` kaydı oluşturulur (`PENDING` durumunda).
3. **Docker Tetikleme**: `dockerService.provisionContainer` çağrılarak ilgili imaj ve kaynak limitleriyle konteyner ayağa kaldırılır.
4. **Proxy Aktivasyonu**: Traefik labels sayesinde domain anında aktif olur.
5. **Tamamlanma**: Site durumu `ACTIVE` olarak güncellenir.
