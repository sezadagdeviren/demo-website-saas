# Otomasyon ve Canlıya Alım Rehberi (CloudPanel & Cloudflare)

Sipariş tamamlandığında sistemin tam otomatik çalışması için izlenmesi gereken teknik yol haritası aşağıdadır.

## 1. Cloudflare Entegrasyonu
Sistem, `cloudflareClient.ts` üzerinden Cloudflare API'sini kullanmaya hazırdır.
- **Gerekli Ayarlar**: API sunucusundaki `.env` dosyasına şu bilgileri ekleyin:
  - `CLOUDFLARE_API_TOKEN`: Cloudflare panelinden alınan "Edit Zone" yetkili token.
  - `CLOUDFLARE_ACCOUNT_ID`: Cloudflare hesap ID'niz.
- **Süreç**: Ödeme yapıldığında `provisioningService`, Cloudflare üzerinde yeni bir "Zone" oluşturur veya mevcut zone'a ilgili DNS kayıtlarını (A ve CNAME) otomatik ekler.

## 2. CloudPanel Entegrasyonu (Vhost Oluşturma)
CloudPanel'in kendi API'si veya CLI (`cp-cli`) aracı kullanılır.
- **Yöntem**: API sunucusu, CloudPanel'in yüklü olduğu sunucuya SSH üzerinden komut gönderir:
  ```bash
  site:add:php --domain=domain.com --php-version=8.2 --vhost-template=nextjs
  ```
- **İyileştirme**: Bu süreç `provisioningService` içindeki `processHostingOnly` fonksiyonuna SSH kütüphanesi (örn: `ssh2`) eklenerek tam otomatik hale getirilmelidir.

## 3. Veritabanı ve Dosya Dağıtımı (Deployment)
- **Database**: Sistem şu an her satın alım için yeni bir PostgreSQL şeması (`tenant_user_ID`) oluşturur ve demı verilerini yükler.
- **File Sync**: CloudPanel üzerinde oluşturulan klasöre, seçilen şablonun dosyaları `rsync` veya git deploy ile aktarılır.

## 4. Sipariş Tamamlandığında Kullanıcı Deneyimi
- **Yönlendirme**: Ödeme başarılı olduğunda kullanıcı Marketplace üzerinden `/dashboard/sites` sayfasına yönlendirilir.
- **Durum Takibi**: Burada sitenin durumu "Hazırlanıyor" (Provisioning) olarak görünür.
- **Tamamlanma**: Ortalama 2-3 dakika içinde (DNS yayılımına bağlı olarak) durum "Aktif"e döner ve kullanıcıya giriş bilgileri mail atılır.
