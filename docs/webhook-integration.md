# Webhook ve Ödeme Entegrasyonları

Bu dokümantasyon, Demo Website SaaS platformunda kullanılan webhook ve ödeme entegrasyonlarını açıklar.

## Stripe Entegrasyonu

### Webhook Ayarları

Stripe webhook'larını yapılandırmak için aşağıdaki adımları izleyin:

1. [Stripe Dashboard](https://dashboard.stripe.com/webhooks)'a giriş yapın
2. "Webhooks" sayfasına gidin ve "Add endpoint" butonuna tıklayın
3. Webhook URL'sini girin: `https://your-api-domain.com/api/v1/webhooks/stripe`
4. Aşağıdaki olayları seçin:
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `customer.subscription.trial_will_end`
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`
   - `customer.created`
   - `customer.updated`
   - `customer.deleted`
   - `product.created`
   - `product.updated`
   - `product.deleted`
   - `price.created`
   - `price.updated`
   - `price.deleted`
   - `charge.refunded`
   - `refund.created`
   - `refund.updated`
5. "Add endpoint" butonuna tıklayın
6. Oluşturulan webhook secret'ını kopyalayın ve `.env.local` dosyasındaki `STRIPE_WEBHOOK_SECRET` değişkenine ekleyin

### Ödeme Entegrasyonu

Stripe ödeme entegrasyonunu kullanmak için:

1. Stripe hesabınızdan API anahtarlarını alın
2. `.env.local` dosyasına aşağıdaki değişkenleri ekleyin:
   ```
   STRIPE_SECRET_KEY=sk_test_your_secret_key
   STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
   STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key
   ```
3. Ödeme işlemleri için API endpoint'lerini kullanın:
   - `POST /api/v1/payments/payment-intents`: Ödeme niyeti oluşturma
   - `POST /api/v1/payments/subscriptions`: Abonelik oluşturma
   - `POST /api/v1/payments/subscriptions/cancel`: Abonelik iptal etme
   - `POST /api/v1/payments/payment-methods/attach`: Ödeme yöntemi ekleme
   - `POST /api/v1/payments/billing-portal`: Müşteri portalı oturumu oluşturma
   - `POST /api/v1/payments/checkout-sessions`: Checkout oturumu oluşturma

## PayTR Entegrasyonu

### Webhook Ayarları

PayTR webhook'larını yapılandırmak için:

1. PayTR Merchant Panel'e giriş yapın
2. "Ayarlar" > "API Entegrasyonu" sayfasına gidin
3. Bildirim URL'sini girin: `https://your-api-domain.com/api/v1/paytr/webhook`
4. Gerekli API bilgilerini alın (Merchant ID, Merchant Key, Merchant Salt)
5. `.env.local` dosyasına aşağıdaki değişkenleri ekleyin:
   ```
   PAYTR_MERCHANT_ID=your_merchant_id
   PAYTR_MERCHANT_KEY=your_merchant_key
   PAYTR_MERCHANT_SALT=your_merchant_salt
   ```

### Ödeme Entegrasyonu

PayTR ödeme entegrasyonunu kullanmak için:

1. Ödeme iframe'i oluşturmak için API endpoint'ini kullanın:
   - `POST /api/v1/paytr/create-payment`
2. Ödeme durumunu kontrol etmek için:
   - `GET /api/v1/paytr/check-payment/:merchantOid`
3. İade işlemi için:
   - `POST /api/v1/paytr/refund/:merchantOid`

## Webhook Test Aracı

Webhook'ları test etmek için bir test aracı oluşturduk:

```bash
# Webhook testlerini çalıştırmak için
pnpm run test:webhooks
```

Bu komut, hem Stripe hem de PayTR webhook'larını test eder ve sonuçları konsola yazdırır.

## Webhook İdempotency

Webhook'ların birden fazla kez işlenmesini önlemek için idempotency mekanizması kullandık:

1. Her webhook için benzersiz bir anahtar oluşturulur (Stripe için event ID, PayTR için merchant_oid + status)
2. Bu anahtar Redis'te saklanır ve TTL (time-to-live) ile ayarlanır
3. Aynı webhook tekrar gelirse, Redis'te kontrol edilir ve daha önce işlenmişse atlanır

Bu sayede, webhook'lar ağ sorunları nedeniyle tekrar gönderilse bile, işlemler yalnızca bir kez gerçekleştirilir.

## Webhook Güvenliği

Webhook'ların güvenliğini sağlamak için:

1. Stripe webhook'ları için imza doğrulama kullanılır (`stripe-signature` header)
2. PayTR webhook'ları için hash doğrulama kullanılır
3. Webhook'lar yalnızca doğrulanmış istekleri kabul eder
4. Webhook endpoint'leri kimlik doğrulama gerektirmez, ancak imza/hash doğrulaması gerektirir

## Hata İşleme

Webhook işleme sırasında hatalar oluşursa:

1. Hatalar günlüğe kaydedilir
2. Webhook işleme kuyruğuna eklenir ve daha sonra tekrar denenir
3. Belirli bir sayıda deneme sonrası başarısız olursa, dead-letter kuyruğuna taşınır
4. Kritik hatalar için bildirimler gönderilir

## Webhook Akışı

1. Webhook isteği alınır
2. İmza/hash doğrulanır
3. İdempotency kontrolü yapılır
4. Webhook türüne göre ilgili işlem gerçekleştirilir
5. İşlem sonucu günlüğe kaydedilir
6. Webhook işlenmiş olarak işaretlenir
7. Başarılı yanıt gönderilir

## Webhook Monitoring

Webhook'ları izlemek için:

1. Her webhook için audit log kaydı oluşturulur
2. Webhook işleme süreleri ölçülür
3. Başarısız webhook'lar için uyarılar gönderilir
4. Webhook dashboard'unda webhook aktivitesi izlenebilir
