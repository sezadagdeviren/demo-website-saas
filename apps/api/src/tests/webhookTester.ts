import axios from 'axios';
import crypto from 'crypto';

/**
 * Stripe webhook test aracı
 */
class StripeWebhookTester {
  private webhookUrl: string;
  private webhookSecret: string;
  
  constructor(webhookUrl: string, webhookSecret: string) {
    this.webhookUrl = webhookUrl;
    this.webhookSecret = webhookSecret;
  }
  
  /**
   * Stripe webhook imzası oluştur
   */
  private generateSignature(payload: any, timestamp: number): string {
    const payloadString = JSON.stringify(payload);
    const signedPayload = `${timestamp}.${payloadString}`;
    const signature = crypto
      .createHmac('sha256', this.webhookSecret)
      .update(signedPayload)
      .digest('hex');
    
    return `t=${timestamp},v1=${signature}`;
  }
  
  /**
   * Test webhook gönder
   */
  async sendTestWebhook(eventType: string, data: any): Promise<any> {
    const timestamp = Math.floor(Date.now() / 1000);
    const eventId = `evt_test_${Date.now()}`;
    
    const payload = {
      id: eventId,
      object: 'event',
      api_version: '2025-09-30',
      created: timestamp,
      data: {
        object: data,
      },
      livemode: false,
      pending_webhooks: 0,
      request: {
        id: `req_test_${Date.now()}`,
        idempotency_key: `idempotency_test_${Date.now()}`,
      },
      type: eventType,
    };
    
    const signature = this.generateSignature(payload, timestamp);
    
    try {
      const response = await axios.post(this.webhookUrl, payload, {
        headers: {
          'Content-Type': 'application/json',
          'Stripe-Signature': signature,
        },
      });
      
      return {
        success: true,
        status: response.status,
        data: response.data,
        eventId,
      };
    } catch (error: any) {
      return {
        success: false,
        status: error.response?.status,
        data: error.response?.data,
        error: error.message,
        eventId,
      };
    }
  }
}

/**
 * PayTR webhook test aracı
 */
class PayTRWebhookTester {
  private webhookUrl: string;
  private merchantId: string;
  private merchantKey: string;
  private merchantSalt: string;
  
  constructor(webhookUrl: string, merchantId: string, merchantKey: string, merchantSalt: string) {
    this.webhookUrl = webhookUrl;
    this.merchantId = merchantId;
    this.merchantKey = merchantKey;
    this.merchantSalt = merchantSalt;
  }
  
  /**
   * PayTR webhook hash'i oluştur
   */
  private generateHash(merchantOid: string, status: string, totalAmount: string): string {
    const hashStr = `${merchantOid}${this.merchantSalt}${status}${totalAmount}`;
    return crypto.createHmac('sha256', this.merchantKey).update(hashStr).digest('base64');
  }
  
  /**
   * Test webhook gönder
   */
  async sendTestWebhook(params: {
    merchantOid: string;
    status: 'success' | 'failed';
    totalAmount: string;
    email?: string;
  }): Promise<any> {
    const { merchantOid, status, totalAmount, email } = params;
    
    const hash = this.generateHash(merchantOid, status, totalAmount);
    
    const payload = {
      merchant_id: this.merchantId,
      merchant_oid: merchantOid,
      status,
      total_amount: totalAmount,
      hash,
      payment_type: 'card',
      payment_amount: totalAmount,
      installment_count: '1',
      currency: 'TL',
      test_mode: '1',
      email: email || 'test@example.com',
    };
    
    try {
      const response = await axios.post(this.webhookUrl, payload, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      });
      
      return {
        success: true,
        status: response.status,
        data: response.data,
        merchantOid,
      };
    } catch (error: any) {
      return {
        success: false,
        status: error.response?.status,
        data: error.response?.data,
        error: error.message,
        merchantOid,
      };
    }
  }
}

/**
 * Webhook test fonksiyonu
 */
async function testWebhooks() {
  // Stripe webhook tester
  const stripeWebhookUrl = 'http://localhost:4000/api/v1/webhooks/stripe';
  const stripeWebhookSecret = process.env.STRIPE_WEBHOOK_SECRET || 'whsec_12345678901234567890123456789012';
  const stripeTester = new StripeWebhookTester(stripeWebhookUrl, stripeWebhookSecret);
  
  // PayTR webhook tester
  const paytrWebhookUrl = 'http://localhost:4000/api/v1/paytr/webhook';
  const paytrMerchantId = process.env.PAYTR_MERCHANT_ID || '123456';
  const paytrMerchantKey = process.env.PAYTR_MERCHANT_KEY || 'your_merchant_key';
  const paytrMerchantSalt = process.env.PAYTR_MERCHANT_SALT || 'your_merchant_salt';
  const paytrTester = new PayTRWebhookTester(paytrWebhookUrl, paytrMerchantId, paytrMerchantKey, paytrMerchantSalt);
  
  console.log('Starting webhook tests...');
  
  // Test Stripe payment_intent.succeeded webhook
  console.log('\nTesting Stripe payment_intent.succeeded webhook...');
  const paymentIntentResult = await stripeTester.sendTestWebhook('payment_intent.succeeded', {
    id: 'pi_test_123456789',
    object: 'payment_intent',
    amount: 5000, // $50.00
    currency: 'usd',
    status: 'succeeded',
    customer: 'cus_test_123456789',
    metadata: {
      tenantId: 'test-tenant',
      email: 'test@example.com',
    },
  });
  console.log(paymentIntentResult);
  
  // Test Stripe customer.subscription.created webhook
  console.log('\nTesting Stripe customer.subscription.created webhook...');
  const subscriptionResult = await stripeTester.sendTestWebhook('customer.subscription.created', {
    id: 'sub_test_123456789',
    object: 'subscription',
    customer: 'cus_test_123456789',
    status: 'active',
    current_period_start: Math.floor(Date.now() / 1000),
    current_period_end: Math.floor(Date.now() / 1000) + 30 * 24 * 60 * 60, // 30 days
    metadata: {
      tenantId: 'test-tenant',
      planId: 'plan_test_123456789',
    },
    items: {
      object: 'list',
      data: [
        {
          id: 'si_test_123456789',
          object: 'subscription_item',
          price: {
            id: 'price_test_123456789',
            object: 'price',
            active: true,
            currency: 'usd',
            unit_amount: 5000, // $50.00
            recurring: {
              interval: 'month',
              interval_count: 1,
            },
          },
        },
      ],
    },
  });
  console.log(subscriptionResult);
  
  // Test PayTR success webhook
  console.log('\nTesting PayTR success webhook...');
  const paytrSuccessResult = await paytrTester.sendTestWebhook({
    merchantOid: `test_${Date.now()}`,
    status: 'success',
    totalAmount: '5000', // 50.00 TL
    email: 'test@example.com',
  });
  console.log(paytrSuccessResult);
  
  // Test PayTR failed webhook
  console.log('\nTesting PayTR failed webhook...');
  const paytrFailedResult = await paytrTester.sendTestWebhook({
    merchantOid: `test_${Date.now()}`,
    status: 'failed',
    totalAmount: '5000', // 50.00 TL
    email: 'test@example.com',
  });
  console.log(paytrFailedResult);
  
  console.log('\nWebhook tests completed.');
}

// Eğer bu dosya doğrudan çalıştırılırsa testleri başlat
if (require.main === module) {
  testWebhooks().catch(console.error);
}

export { StripeWebhookTester, PayTRWebhookTester, testWebhooks };
