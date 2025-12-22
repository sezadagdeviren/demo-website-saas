# Yerel VM (CloudPanel) Test Yapılandırması

Bu plan, UTM üzerindeki Ubuntu sanal makinesini (192.168.64.3) eksiksiz bir test ortamına dönüştürmeyi hedefler.

## Yapılacaklar

### 1. Host Makinesi (Mac) Yapılandırması
- `/etc/hosts` dosyasının güncellenerek yerel domainlerin VM IP'sine yönlendirilmesi.
  ```text
  192.168.64.3 api.demosaas.local
  192.168.64.3 admin.demosaas.local
  192.168.64.3 marketplace.demosaas.local
  ```

### 2. API Yapılandırması
- `apps/api/src/index.ts` içindeki CORS listesine yerel domainlerin eklenmesi (Eğer ekli değilse).
- `.env` dosyasında veritabanı bağlantılarının VM'e göre ayarlanması.

### 3. CloudPanel Yapılandırması
- CloudPanel üzerinde PHP/Node.js sitelerinin oluşturulması.
- Ters proxy (Reverse Proxy) ayarlarının yapılması.

## Önerilen Test Adımları

1. **Deployment Öykünmesi:** Kodu VM'e çekip çalıştırarak gerçek bir sunucudaki davranışını gözlemlemek.
2. **Multi-Tenant Testi:** Yeni oluşturulan sitelerin (örn. `mysite.demosaas.local`) CloudPanel tarafından nasıl karşılandığını test etmek.
3. **SSL Taklidi:** CloudPanel'in sağladığı self-signed sertifikalarla HTTPS geçişlerini test etmek.

## Kullanıcıdan Yanıt Beklenen Konular
- VM içinde Docker mı kullanacaksınız yoksa doğrudan CloudPanel'in PHP/Node servislerini mi?
- Veritabanı (PostgreSQL/MongoDB) VM içinde mi kurulu yoksa Mac üzerindeki Docker'ı mı kullanacak?
