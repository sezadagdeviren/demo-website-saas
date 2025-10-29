# Ödeme Entegrasyonları

Bu dokümantasyon, Demo Website SaaS platformunda kullanılan ödeme entegrasyonlarını detaylı olarak açıklar.

## Stripe Entegrasyonu

### Kurulum

Stripe entegrasyonunu kullanmak için:

1. [Stripe Dashboard](https://dashboard.stripe.com/)'a giriş yapın ve hesap oluşturun
2. API anahtarlarını alın (Publishable Key ve Secret Key)
3. `.env.local` dosyasına aşağıdaki değişkenleri ekleyin:
   ```
   STRIPE_SECRET_KEY=sk_test_your_secret_key
   STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key
   STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
   ```

### Ürün ve Fiyat Yapılandırması

1. Stripe Dashboard'da "Products" sayfasına gidin
2. Abonelik planları için ürünler oluşturun (örn. Basic, Pro, Enterprise)
3. Her ürün için fiyat oluşturun (aylık, yıllık, vb.)
4. Oluşturulan ürün ve fiyat ID'lerini not alın

### Ödeme Akışı

Stripe ile ödeme işlemi akışı:

1. **Müşteri Oluşturma**: Kullanıcı kaydı sırasında veya ilk ödeme öncesinde Stripe müşterisi oluşturulur
   ```javascript
   const customer = await paymentService.createStripeCustomer(email, name, tenantId);
   ```

2. **Ödeme Niyeti Oluşturma**: Tek seferlik ödemeler için ödeme niyeti (payment intent) oluşturulur
   ```javascript
   const paymentIntent = await paymentService.createPaymentIntent(amount, currency, customerId, tenantId);
   ```

3. **Ödeme Yöntemi Ekleme**: Kullanıcının ödeme yöntemi (kredi kartı, banka hesabı) eklenir
   ```javascript
   await paymentService.attachPaymentMethod(customerId, paymentMethodId);
   ```

4. **Abonelik Oluşturma**: Kullanıcı için abonelik planı oluşturulur
   ```javascript
   const subscription = await paymentService.createSubscription(customerId, priceId, tenantId, planId);
   ```

5. **Checkout Oturumu**: Kullanıcıyı Stripe Checkout sayfasına yönlendirmek için oturum oluşturulur
   ```javascript
   const session = await paymentService.createCheckoutSession(customerId, priceId, successUrl, cancelUrl);
   ```

6. **Müşteri Portalı**: Kullanıcının abonelik ve ödeme yöntemlerini yönetebilmesi için portal oturumu oluşturulur
   ```javascript
   const session = await paymentService.createBillingPortalSession(customerId, returnUrl);
   ```

### API Endpoint'leri

Stripe entegrasyonu için API endpoint'leri:

- `POST /api/v1/payments/payment-intents`: Ödeme niyeti oluşturma
- `POST /api/v1/payments/subscriptions`: Abonelik oluşturma
- `POST /api/v1/payments/subscriptions/cancel`: Abonelik iptal etme
- `POST /api/v1/payments/payment-methods/attach`: Ödeme yöntemi ekleme
- `POST /api/v1/payments/billing-portal`: Müşteri portalı oturumu oluşturma
- `POST /api/v1/payments/checkout-sessions`: Checkout oturumu oluşturma

### Webhook Olayları

Stripe webhook'ları ile izlenen olaylar:

- **Ödeme Olayları**:
  - `payment_intent.succeeded`: Ödeme başarılı olduğunda
  - `payment_intent.payment_failed`: Ödeme başarısız olduğunda

- **Abonelik Olayları**:
  - `customer.subscription.created`: Yeni abonelik oluşturulduğunda
  - `customer.subscription.updated`: Abonelik güncellendiğinde
  - `customer.subscription.deleted`: Abonelik silindiğinde
  - `customer.subscription.trial_will_end`: Deneme süresi bitmek üzere olduğunda

- **Fatura Olayları**:
  - `invoice.payment_succeeded`: Fatura ödemesi başarılı olduğunda
  - `invoice.payment_failed`: Fatura ödemesi başarısız olduğunda

- **Müşteri Olayları**:
  - `customer.created`: Yeni müşteri oluşturulduğunda
  - `customer.updated`: Müşteri bilgileri güncellendiğinde
  - `customer.deleted`: Müşteri silindiğinde

## PayTR Entegrasyonu

### Kurulum

PayTR entegrasyonunu kullanmak için:

1. [PayTR Merchant Panel](https://www.paytr.com/)'e giriş yapın ve hesap oluşturun
2. API bilgilerini alın (Merchant ID, Merchant Key, Merchant Salt)
3. `.env.local` dosyasına aşağıdaki değişkenleri ekleyin:
   ```
   PAYTR_MERCHANT_ID=your_merchant_id
   PAYTR_MERCHANT_KEY=your_merchant_key
   PAYTR_MERCHANT_SALT=your_merchant_salt
   ```

### Ödeme Akışı

PayTR ile ödeme işlemi akışı:

1. **Ödeme İframe Oluşturma**: Kullanıcıya gösterilecek ödeme iframe'i için token oluşturulur
   ```javascript
   const paytrResponse = await paytrService.createIframeToken({
     orderId,
     amount,
     basketItems,
     email,
     successUrl,
     failUrl,
     userIp,
   });
   ```

2. **İframe Gösterme**: Oluşturulan iframe URL'si kullanıcıya gösterilir
   ```html
   <iframe src="https://www.paytr.com/odeme/guvenli/TOKEN" frameborder="0"></iframe>
   ```

3. **Webhook Bildirimi**: Ödeme tamamlandığında PayTR webhook gönderir
   ```javascript
   // PayTR webhook handler
   app.post('/api/v1/paytr/webhook', handlePaytrWebhook);
   ```

4. **Ödeme Durumu Kontrolü**: Ödeme durumu API üzerinden kontrol edilebilir
   ```javascript
   const paymentStatus = await paytrService.checkPayment(merchantOid);
   ```

5. **İade İşlemi**: Gerekirse ödeme iade edilebilir
   ```javascript
   const refundResult = await paytrService.refund({
     merchantOid,
     amount,
     refundReason,
   });
   ```

### API Endpoint'leri

PayTR entegrasyonu için API endpoint'leri:

- `POST /api/v1/paytr/create-payment`: Ödeme iframe'i oluşturma
- `POST /api/v1/paytr/webhook`: PayTR webhook handler
- `GET /api/v1/paytr/check-payment/:merchantOid`: Ödeme durumu kontrolü
- `POST /api/v1/paytr/refund/:merchantOid`: İade işlemi

## Çoklu PSP Entegrasyonu

### PSP Adaptör Sistemi

Farklı ödeme sağlayıcılarını (PSP) desteklemek için bir adaptör sistemi kullanılır:

1. **Ortak Arayüz**: Tüm PSP'ler için ortak bir arayüz tanımlanır
   ```typescript
   interface PaymentProvider {
     createPayment(params: CreatePaymentParams): Promise<PaymentResponse>;
     checkPayment(paymentId: string): Promise<PaymentStatus>;
     refundPayment(params: RefundParams): Promise<RefundResponse>;
     handleWebhook(req: Request, res: Response): Promise<void>;
   }
   ```

2. **PSP Adaptörleri**: Her PSP için bu arayüzü uygulayan adaptörler oluşturulur
   ```typescript
   class StripeAdapter implements PaymentProvider { ... }
   class PayTRAdapter implements PaymentProvider { ... }
   ```

3. **Fabrika Deseni**: İstenilen PSP'yi dinamik olarak seçmek için fabrika deseni kullanılır
   ```typescript
   class PaymentProviderFactory {
     static getProvider(type: 'stripe' | 'paytr'): PaymentProvider {
       switch (type) {
         case 'stripe':
           return new StripeAdapter();
         case 'paytr':
           return new PayTRAdapter();
         default:
           throw new Error('Unsupported payment provider');
       }
     }
   }
   ```

### Tenant Bazlı PSP Yapılandırması

Her tenant için farklı PSP yapılandırması desteklenir:

1. **Tenant Ayarları**: Her tenant için tercih edilen PSP ve yapılandırma ayarları saklanır
   ```javascript
   const tenantSettings = await prisma.tenantSettings.findUnique({
     where: { tenantId },
     include: { paymentIntegrations: true },
   });
   ```

2. **Dinamik PSP Seçimi**: Tenant ayarlarına göre uygun PSP seçilir
   ```javascript
   const provider = PaymentProviderFactory.getProvider(tenantSettings.preferredPaymentProvider);
   const payment = await provider.createPayment(params);
   ```

3. **Çoklu PSP Desteği**: Bir tenant birden fazla PSP kullanabilir
   ```javascript
   // Tenant için aktif PSP'leri al
   const activeProviders = tenantSettings.paymentIntegrations
     .filter(integration => integration.active)
     .map(integration => integration.provider);
   ```

## Test ve Geliştirme

### Test Ortamı

Ödeme entegrasyonlarını test etmek için:

1. **Test Modunda Çalıştırma**: Tüm PSP'ler test modunda çalıştırılır
   ```javascript
   const testMode = process.env.NODE_ENV !== 'production';
   ```

2. **Test Kartları**: Test ödemeleri için test kartları kullanılır
   - Stripe: `4242 4242 4242 4242` (başarılı ödeme)
   - Stripe: `4000 0000 0000 0002` (başarısız ödeme)
   - PayTR: `4355 0843 5508 4358` (başarılı ödeme)

3. **Webhook Testi**: Webhook'ları test etmek için bir test aracı kullanılır
   ```bash
   pnpm run test:webhooks
   ```

### Güvenlik Önlemleri

1. **API Anahtarları**: Tüm API anahtarları güvenli bir şekilde saklanır ve ortam değişkenleri üzerinden erişilir
2. **Webhook İmzaları**: Tüm webhook istekleri imza doğrulaması ile kontrol edilir
3. **HTTPS**: Tüm ödeme işlemleri HTTPS üzerinden yapılır
4. **PCI-DSS Uyumluluğu**: Kredi kartı bilgileri doğrudan PSP'lere gönderilir, sunucuda saklanmaz

## Hata İşleme ve Loglama

1. **Yapılandırılmış Hatalar**: Ödeme işlemlerinde oluşan hatalar yapılandırılmış bir şekilde ele alınır
   ```javascript
   try {
     // Ödeme işlemi
   } catch (error) {
     logger.error(`Payment error: ${error.message}`, {
       error,
       tenantId,
       userId,
       paymentAmount: amount,
     });
     throw new AppError('Payment processing failed', 500);
   }
   ```

2. **Detaylı Loglama**: Tüm ödeme işlemleri detaylı olarak loglanır
   ```javascript
   logger.info(`Payment successful: ${paymentId}`, {
     tenantId,
     userId,
     amount,
     currency,
     provider: 'stripe',
   });
   ```

3. **Audit Log**: Ödeme işlemleri için audit log kaydı oluşturulur
   ```javascript
   await prisma.auditLog.create({
     data: {
       organizationId,
       userId,
       action: 'PAYMENT_PROCESSED',
       resource: 'Payment',
       resourceId: paymentId,
       metadata: {
         amount,
         currency,
         provider: 'stripe',
       },
     },
   });
   ```
