# 08 - Cloudflare Tunnel (Argo Tunnel) Kurulum Rehberi

Cloudflare Tunnel, UTM sanal makinenizde (VM) yerel olarak çalışan servislerinizi (API, Marketplace, Admin), dışarıya herhangi bir port açmanıza gerek kalmadan (Port Forwarding yapmadan) güvenli bir şekilde internete açmanızı sağlar.

## 🌟 Avantajları
- **Güvenlik:** Evinizin/Ofisinizin dış IP adresi saldırganlar tarafından görülmez.
- **Kolaylık:** Modem ayarlarında port açma derdi yoktur.
- **SSL:** Cloudflare üzerinden otomatik ve ücretsiz HTTPS sertifikası sağlanır.
- **Gerçek Domain:** Uygulamanızı `api.senindomaining.com` gibi gerçek adreslerle test edebilirsiniz.

---

## 🛠️ Ön Gereksinimler
1. Cloudflare hesabınıza eklenmiş bir **Domain** (Örn: `digitalcrossmarketing.com`).
2. VM üzerinde internet erişimi.

---

## 🚀 Adım Adım Kurulum

### 1. Cloudflare Dashboard Üzerinden Tünel Oluşturma
Bunu yapmak için kendi bilgisayarınızdaki tarayıcıyı kullanın:
1. [Cloudflare Dashboard](https://dash.cloudflare.com/)'a gidin.
2. Sol menüden **Zero Trust** -> **Networks** -> **Tunnels** yolunu izleyin.
3. **Create a Tunnel** butonuna basın.
4. **Cloudflared** seçeneğini seçin ve tünelinize bir isim verin (Örn: `utm-saas-server`).
5. Kaydedin.

### 2. VM Üzerinde `cloudflared` Kurulumu

Cloudflare'in önerdiği en güncel yöntem olan paket yöneticisini (APT) kullanarak kurulum yapalım. VM terminaline (SSH ile) bağlanın ve şu komutları sırayla çalıştırın:

```bash
# GPG anahtarını ekleyin
sudo mkdir -p --mode=0755 /usr/share/keyrings
curl -fsSL https://pkg.cloudflare.com/cloudflare-public-v2.gpg | sudo tee /usr/share/keyrings/cloudflare-public-v2.gpg >/dev/null

# Depoyu ekleyin
echo 'deb [signed-by=/usr/share/keyrings/cloudflare-public-v2.gpg] https://pkg.cloudflare.com/cloudflared any main' | sudo tee /etc/apt/sources.list.d/cloudflared.list

# Kurulumu yapın
sudo apt-get update && sudo apt-get install cloudflared
```

Kurulum bittikten sonra, Cloudflare dashboard'undan aldığınız **özel token** ile servisi başlatın:

```bash
sudo cloudflared service install <SIZIN_OZEL_TOKENINIZ>
```

Kurulum tamamlandığında Cloudflare Dashboard'da tünel durumunun **HEALTHY** olduğunu göreceksiniz.

### 3. Public Hostname Ayarları (Mapping)
Tünel düzenleme sayfasında **Public Hostname** sekmesine gelin ve aşağıdaki 3 servisi ekleyin:

| Subdomain | Service Type | URL (VM İçindeki Adres) |
| :--- | :--- | :--- |
| `api` | HTTP | `http://localhost:3000` |
| `marketplace` | HTTP | `http://localhost:3006` |
| `admin` | HTTP | `http://localhost:3007` |

*Not: Eğer domaininiz `example.com` ise, Marketplace `marketplace.example.com` adresi üzerinden VM'deki `3006` portuna bağlanacaktır.*

---

## ⚙️ Uygulama Dosyalarını Yapılandırma
Tüneli kurduktan sonra `apps/api/.env`, `apps/marketplace/.env` ve `apps/admin/.env` dosyalarındaki `NEXT_PUBLIC_API_URL` veya `BASE_URL` gibi değişkenleri yeni gerçek domainlerinizle güncellemeyi unutmayın!

Örnek (Marketplace `.env`):
```env
NEXT_PUBLIC_API_URL=https://api.senindomaining.com/api/v1
```

---

## 🔍 Test Etme
1. VM'de tüm servislerin çalıştığından emin olun (`pm2 status`).
2. Tarayıcıdan `https://marketplace.senindomaining.com` adresine gidin.
3. Kilidi (SSL) kontrol edin ve uygulamanın geldiğini doğrulayın.

> [!TIP]
> Tünel kurulduktan sonra VM'deki IP adresiniz değişse bile Cloudflare tüneli otomatik olarak yeniden bağlanacaktır. Sabit IP (Static IP) gerekmez!
