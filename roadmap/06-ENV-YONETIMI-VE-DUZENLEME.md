# 06 - Environment (Çevre Değişkenleri) Yönetimi

Bu döküman, projenin **Lokal**, **Sanal Sunucu (VM)** ve **Gerçek Sunucu (Production)** ortamları arasında geçiş yaparken `.env` dosyalarının nasıl yönetilmesi gerektiğini açıklar.

## 📦 GitHub ve Paylaşım Stratejisi

Bu projenin GitHub deposunda izlenen strateji şöyledir:

1.  **Hassas Veri Koruması:** `.env` dosyaları `.gitignore` ile korunur ve asla GitHub'a gönderilmez.
2.  **Template Kullanımı:** `infrastructure/env/templates` altındaki dosyalar GitHub'a gönderilir ancak bu dosyalarda **asla gerçek şifreler bulunmamalıdır**. Sadece yapı/değişken isimleri (placeholder) bulunmalıdır.
3.  **Default Değerler:** GitHub'dan çekilen proje varsayılan olarak "Lokal" çalışma yapısına hazırdır.

## 🏗️ Üçlü Ortam Stratejisi

Projede kullanılan `infrastructure/env/apply.sh` scripti ile ortamlar arası geçiş otomatikleştirilmiştir.

### 1. Lokal Ortam (`local`)
Kendi bilgisayarınızda docker-compose portlarını kullanarak (`localhost:5434` vb.) çalışmak içindir.
*   **Komut:** `sh infrastructure/env/apply.sh local`

### 2. Sanal Sunucu Ortamı (`vm`)
Sanal sunucuda (UTM vb.) subdomainler üzerinden (`api.demosaas.local`) çalışmak içindir.
*   **Komut:** `sh infrastructure/env/apply.sh vm`

### 3. Gerçek Sunucu Ortamı (`prod`)
Canlı yayına geçişte gerçek domainler ve HTTPS yapılandırması içindir.
*   **Komut:** `sh infrastructure/env/apply.sh prod`

## 🛠️ Nasıl Uygulanır?

Herhangi bir ortamda çalışmaya başlamadan önce ana dizinden ilgili scripti çalıştırın:

```bash
# Sanal sunucuya geçiş yaptıysanız:
sh infrastructure/env/apply.sh vm
```

Bu komut şu dosyaları otomatik olarak günceller:
- `/.env` (Ana dizin)
- `/apps/api/.env`
- `/apps/marketplace/.env.local`
- `/apps/admin/.env.local`
- `/packages/database/.env`

## ⚠️ Kritik Uyarılar

1.  **Hassas Veriler:** `.env.prod.template` dosyasındaki şifreler sadece placeholder'dır. Production'a geçerken bu dosyayı gerçek şifrelerle güncelleyip scripti o şekilde çalıştırmalısınız.
2.  **Git Ignore:** `.env` dosyaları `.gitignore` içindedir. Template dosyaları ise (`.template`) sadece şablon amaçlıdır ve güvenli olmayan şifreler içermemelidir.
3.  **Docker Hatırlatması:** Ortam değiştirdiğinizde Docker konteynerlarını değil, uygulamaları (`npm run dev` veya `pm2 restart`) yeniden başlatmanız gerekebilir.

---

> [!TIP]
> **Host Dosyası:** Sanal sunucu (`vm`) ortamında `demosaas.local` domainlerinin çalışması için bilgisayarınızdaki `/etc/hosts` dosyasına ilgili IP adresini tanımlamayı unutmayın.
