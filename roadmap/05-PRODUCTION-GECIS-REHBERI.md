# 05 - Production Geçiş Rehberi

Bu döküman, projenin sanal sunucudan (local VM) gerçek bir sunucuya (Production) taşınması sırasında dikkat edilmesi gereken kritik adımları ve sanal sunucuda karşılaşılan hataların production'da nasıl önleneceğini açıklar.

## 1. SSL ve Güvenlik Yapılandırması 🔒

Sanal sunucuda self-signed (kendinden imzalı) sertifikalar kullandığımız için birçok yerde "Unauthorized" veya "Certificate Error" hataları aldık.

### Production'da Ne Yapmalı?
*   **Let's Encrypt:** Gerçek sunucuda mutlaka Let's Encrypt (Certbot) kullanın.
*   **rejectUnauthorized:** Marketplace `api-client.ts` dosyasında eklediğimiz `rejectUnauthorized: false` ayarı production'da **devre dışı** kalmalıdır. Gerçek SSL sertifikası olduğunda bu ayar `true` (veya undefined) olmalıdır.
    ```typescript
    // production'da bu otomatik false olur
    httpsAgent: isDevelopment ? new https.Agent({ rejectUnauthorized: false }) : undefined
    ```

## 2. Kimlik Doğrulama ve Parola Sorunları 🔑

Giriş yaparken aldığımız 401 hatalarının ana sebebi veritabanındaki yanlış parola hash formatıydı.

### Production'da Ne Yapmalı?
*   **Hash Uyumluluğu:** Kullanıcıları manuel SQL ile eklemek yerine her zaman API üzerindeki `/register` endpoint'ini kullanın.
*   **JWT_SECRET:** Sanal sunucudaki `JWT_SECRET` değerini production'da mutlaka değiştirin ve çok güçlü bir anahtar kullanın.
*   **NextAuth URL:** `NEXTAUTH_URL` değerinin production domaininiz (`https://marketplace.demosaas.com`) ile eşleştiğinden emin olun.

## 3. Nginx ve Subdomain Yönetimi 🌐

Local'de `demosaas.local` üzerinden subdomain yönetimi yaptık. Gerçek sunucuda bu akış daha profesyonel olmalıdır.

### Production'da Ne Yapmalı?
*   **Wildcard DNS:** `*.demosaas.com` şeklinde bir A kaydı oluşturarak tüm subdomainleri sunucuya yönlendirin.
*   **Nginx Wildcard SSL:** Tüm subdomainler için wildcard SSL sertifikası alın.
*   **CloudPanel/Plesk:** Eğer bir panel kullanıyorsanız, subdomainlerin ana uygulamaya (Marketplace) yönlendiğinden emin olun.

## 4. Environment Variables (Çevre Değişkenleri) ⚙️

`.env` dosyasındaki localhost yönlendirmelerinin tamamı gerçek domainlerle değiştirilmelidir.

| Değişken | Local (Örnek) | Production (Örnek) |
| :--- | :--- | :--- |
| `API_URL` | `http://api.demosaas.local` | `https://api.demosaas.com` |
| `DATABASE_URL` | `postgresql://localhost:5434/...` | `postgresql://user:pass@db-prod:5432/...` |
| `NODE_ENV` | `development` | `production` |

## 5. Veritabanı Migration ve Seeding 💾

Local'deki verileri production'a taşırken:
1.  `npx prisma migrate deploy` komutunu kullanarak şemayı production veritabanına uygulayın.
2.  İlk admin kullanıcısını oluşturmak için `npx prisma db seed` komutunu kullanın veya kontrollü bir şekilde script çalıştırın.

## 6. PM2 ve Süreç Yönetimi 🚀

Uygulamaların sunucu kapansa bile otomatik başlaması için PM2 kullanın:
```bash
pm2 start ecosystem.config.js --env production
pm2 save
pm2 startup
```

---

> [!IMPORTANT]
> **Önemli:** Sanal sunucuda "çalışsın yeter" mantığıyla yaptığımız esneklikler (örn: güvenli olmayan SSL geçişleri) production'da güvenlik açığı oluşturur. Production geçişinde her zaman SSL'i tam doğrulamalı (strict) kullanın.

---

> [!TIP]
> Bir sonraki adım için `04-FINAL-VE-PRODUCTION.md` dosyasındaki kontrol listesini de inceleyebilirsiniz.
