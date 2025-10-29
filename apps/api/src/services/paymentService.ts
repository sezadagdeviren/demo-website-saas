import Stripe from 'stripe';
import { env } from '@demo-saas/config';
import { prisma } from '@demo-saas/database';
import { logger } from '../utils/logger';

// Stripe istemcisini oluştur
const stripe = new Stripe(env.STRIPE_SECRET_KEY, {
  apiVersion: '2025-09-30',
});

// Ödeme servisi
export class PaymentService {
  /**
   * Stripe müşterisi oluştur
   */
  async createStripeCustomer(email: string, name: string, tenantId: string) {
    try {
      const customer = await stripe.customers.create({
        email,
        name,
        metadata: {
          tenantId,
        },
      });

      logger.info(`Stripe customer created: ${customer.id}`, { email, tenantId });
      return customer;
    } catch (error: any) {
      logger.error(`Error creating Stripe customer: ${error.message}`, { error, email, tenantId });
      throw error;
    }
  }

  /**
   * Ödeme niyeti (payment intent) oluştur
   */
  async createPaymentIntent(amount: number, currency: string, customerId: string, tenantId: string, metadata: Record<string, string> = {}) {
    try {
      const paymentIntent = await stripe.paymentIntents.create({
        amount,
        currency,
        customer: customerId,
        metadata: {
          tenantId,
          ...metadata,
        },
      });

      logger.info(`Payment intent created: ${paymentIntent.id}`, { amount, currency, customerId, tenantId });
      return paymentIntent;
    } catch (error: any) {
      logger.error(`Error creating payment intent: ${error.message}`, { error, amount, currency, customerId, tenantId });
      throw error;
    }
  }

  /**
   * Abonelik oluştur
   */
  async createSubscription(customerId: string, priceId: string, tenantId: string, planId: string, trialDays: number = 14) {
    try {
      const subscription = await stripe.subscriptions.create({
        customer: customerId,
        items: [{ price: priceId }],
        trial_period_days: trialDays,
        metadata: {
          tenantId,
          planId,
        },
      });

      logger.info(`Subscription created: ${subscription.id}`, { customerId, priceId, tenantId, planId });
      return subscription;
    } catch (error: any) {
      logger.error(`Error creating subscription: ${error.message}`, { error, customerId, priceId, tenantId, planId });
      throw error;
    }
  }

  /**
   * Aboneliği iptal et
   */
  async cancelSubscription(subscriptionId: string) {
    try {
      const subscription = await stripe.subscriptions.cancel(subscriptionId);

      logger.info(`Subscription canceled: ${subscription.id}`);
      return subscription;
    } catch (error: any) {
      logger.error(`Error canceling subscription: ${error.message}`, { error, subscriptionId });
      throw error;
    }
  }

  /**
   * Aboneliği güncelle
   */
  async updateSubscription(subscriptionId: string, priceId: string) {
    try {
      // Önce mevcut aboneliği al
      const subscription = await stripe.subscriptions.retrieve(subscriptionId);

      // İlk öğeyi güncelle
      const itemId = subscription.items.data[0].id;

      const updatedSubscription = await stripe.subscriptions.update(subscriptionId, {
        items: [
          {
            id: itemId,
            price: priceId,
          },
        ],
      });

      logger.info(`Subscription updated: ${updatedSubscription.id}`, { priceId });
      return updatedSubscription;
    } catch (error: any) {
      logger.error(`Error updating subscription: ${error.message}`, { error, subscriptionId, priceId });
      throw error;
    }
  }

  /**
   * Ödeme yöntemi ekle
   */
  async attachPaymentMethod(customerId: string, paymentMethodId: string) {
    try {
      await stripe.paymentMethods.attach(paymentMethodId, {
        customer: customerId,
      });

      // Varsayılan ödeme yöntemi olarak ayarla
      await stripe.customers.update(customerId, {
        invoice_settings: {
          default_payment_method: paymentMethodId,
        },
      });

      logger.info(`Payment method attached: ${paymentMethodId}`, { customerId });
      return true;
    } catch (error: any) {
      logger.error(`Error attaching payment method: ${error.message}`, { error, customerId, paymentMethodId });
      throw error;
    }
  }

  /**
   * Fatura oluştur
   */
  async createInvoice(customerId: string, description: string, amount: number, currency: string) {
    try {
      // Önce bir fatura öğesi oluştur
      const invoiceItem = await stripe.invoiceItems.create({
        customer: customerId,
        amount,
        currency,
        description,
      });

      // Faturayı oluştur ve hemen gönder
      const invoice = await stripe.invoices.create({
        customer: customerId,
        auto_advance: true,
      });

      // Faturayı finalize et
      const finalizedInvoice = await stripe.invoices.finalizeInvoice(invoice.id);

      // Faturayı gönder
      await stripe.invoices.pay(finalizedInvoice.id);

      logger.info(`Invoice created and paid: ${finalizedInvoice.id}`, { customerId, amount, currency });
      return finalizedInvoice;
    } catch (error: any) {
      logger.error(`Error creating invoice: ${error.message}`, { error, customerId, amount, currency });
      throw error;
    }
  }

  /**
   * İade oluştur
   */
  async createRefund(paymentIntentId: string, amount?: number) {
    try {
      const refund = await stripe.refunds.create({
        payment_intent: paymentIntentId,
        amount,
      });

      logger.info(`Refund created: ${refund.id}`, { paymentIntentId, amount });
      return refund;
    } catch (error: any) {
      logger.error(`Error creating refund: ${error.message}`, { error, paymentIntentId, amount });
      throw error;
    }
  }

  /**
   * Stripe checkout session oluştur
   */
  async createCheckoutSession(customerId: string, priceId: string, successUrl: string, cancelUrl: string) {
    try {
      const session = await stripe.checkout.sessions.create({
        customer: customerId,
        payment_method_types: ['card'],
        line_items: [
          {
            price: priceId,
            quantity: 1,
          },
        ],
        mode: 'subscription',
        success_url: successUrl,
        cancel_url: cancelUrl,
      });

      logger.info(`Checkout session created: ${session.id}`, { customerId, priceId });
      return session;
    } catch (error: any) {
      logger.error(`Error creating checkout session: ${error.message}`, { error, customerId, priceId });
      throw error;
    }
  }

  /**
   * Müşteri portalı oturumu oluştur
   */
  async createBillingPortalSession(customerId: string, returnUrl: string) {
    try {
      const session = await stripe.billingPortal.sessions.create({
        customer: customerId,
        return_url: returnUrl,
      });

      logger.info(`Billing portal session created: ${session.id}`, { customerId });
      return session;
    } catch (error: any) {
      logger.error(`Error creating billing portal session: ${error.message}`, { error, customerId });
      throw error;
    }
  }

  /**
   * Ürün oluştur
   */
  async createProduct(name: string, description: string, metadata: Record<string, string> = {}) {
    try {
      const product = await stripe.products.create({
        name,
        description,
        metadata,
      });

      logger.info(`Product created: ${product.id}`, { name });
      return product;
    } catch (error: any) {
      logger.error(`Error creating product: ${error.message}`, { error, name });
      throw error;
    }
  }

  /**
   * Fiyat oluştur
   */
  async createPrice(productId: string, amount: number, currency: string, interval: 'month' | 'year') {
    try {
      const price = await stripe.prices.create({
        product: productId,
        unit_amount: amount,
        currency,
        recurring: {
          interval,
        },
      });

      logger.info(`Price created: ${price.id}`, { productId, amount, currency, interval });
      return price;
    } catch (error: any) {
      logger.error(`Error creating price: ${error.message}`, { error, productId, amount, currency, interval });
      throw error;
    }
  }

  /**
   * Tüm ürünleri getir
   */
  async listProducts() {
    try {
      const products = await stripe.products.list({
        active: true,
        limit: 100,
      });

      return products.data;
    } catch (error: any) {
      logger.error(`Error listing products: ${error.message}`, { error });
      throw error;
    }
  }

  /**
   * Tüm fiyatları getir
   */
  async listPrices() {
    try {
      const prices = await stripe.prices.list({
        active: true,
        limit: 100,
      });

      return prices.data;
    } catch (error: any) {
      logger.error(`Error listing prices: ${error.message}`, { error });
      throw error;
    }
  }

  /**
   * Müşteri bilgilerini getir
   */
  async getCustomer(customerId: string) {
    try {
      const customer = await stripe.customers.retrieve(customerId);
      return customer;
    } catch (error: any) {
      logger.error(`Error retrieving customer: ${error.message}`, { error, customerId });
      throw error;
    }
  }

  /**
   * Abonelik bilgilerini getir
   */
  async getSubscription(subscriptionId: string) {
    try {
      const subscription = await stripe.subscriptions.retrieve(subscriptionId);
      return subscription;
    } catch (error: any) {
      logger.error(`Error retrieving subscription: ${error.message}`, { error, subscriptionId });
      throw error;
    }
  }
}

// Ödeme servisi örneğini dışa aktar
export const paymentService = new PaymentService();
