# SaaS Sipariş Akış Senaryosu (Güncel)

Bu belge, kullanıcının kayıt aşamasından başlayarak bir web sitesi satın alma sürecini ve platformun basitleştirilmiş yapısını (Organization kaldırılmış hali) tanımlar.

## 1. Faz: Giriş ve Kayıt (Auth First)
- **Kural:** Web sitesi alabilmek için kullanıcının hesabı olmalı ve giriş yapmış olmalıdır.
- **Eylem:** Kullanıcı kayıt olur veya mevcut hesabıyla giriş yapar.
- **Teknik:** Başarılı girişten sonra kullanıcı ana sayfaya veya Şablonlar sayfasına yönlendirilir.

## 2. Faz: Şablon Seçimi ve Sepet
- **Eylem:** Kullanıcı istediği şablonu (Template) seçer.
- **Eylem:** "Sepete Ekle" butonuna basar.
- **Eylem:** "Sepete Git" diyerek ödeme adımına başlar.

## 3. Faz: Domain Ayarları
- **Eylem:** Domain sorgulama ekranı gelir.
- **Seçenek 1:** Kullanıcı yeni domain sorgular (Whois).
- **Seçenek 2:** Kullanıcı "Mevcut domainimi kullanacağım" butonuna basarak doğrudan ilerler.

## 4. Faz: Hosting Planı Seçimi
Kullanıcı aşağıdaki üç paketten birini seçer veya "Mevcut hostingim var" diyerek atlar:

| Paket Adı | Disk Alanı | Trafik (BW) |
| :--- | :--- | :--- |
| **Başlangıç (Starter)** | 2 GB NVMe | 20 GB |
| **Profesyonel (Pro)** | 10 GB NVMe | 100 GB |
| **Gelişmiş (Elite)** | 30 GB NVMe | Sınırsız |

- **Seçenek:** "Mevcut hostingim var" seçilirse hosting ücreti yansımaz, sadece yazılım kurulumu hedeflenir.

## 5. Faz: Ekstra Hizmetler (KALDIRILDI)
- Bu adım süreçten tamamen çıkartılmıştır. Doğrudan İletişim/Fatura adımına geçilir.

## 6. Faz: İletişim ve Fatura Bilgileri
- **Seçenek:** Kullanıcı "Bireysel" veya "Kurumsal" seçimi yapar.
- **Bireysel:** T.C. Kimlik No (opsiyonel), Adres.
- **Kurumsal:** Firma Ünvanı, Vergi Dairesi, Vergi No, Adres.

## 7. Faz: Ödeme ve Aktivasyon
- **Eylem:** PayTR üzerinden ödeme tamamlanır.
- **Teknik:** Ödeme başarılı olduğunda sistem `Organization` kavramı olmadan doğrudan `User` ile `Site` ilişkisini kurar.

---

### KRİTİK DEĞİŞİKLİK: Organizasyon Yapısının Kaldırılması
- Veritabanı, frontend ve backend üzerindeki tüm `Organization` modelleri ve ilişkileri kaldırılacaktır.
- Tüm varlıklar (Site, Domain, Payment vb.) doğrudan `User` modeline bağlanacaktır.
- `/api/v1/organizations` çağrıları hiyerarşiden silinecektir.
