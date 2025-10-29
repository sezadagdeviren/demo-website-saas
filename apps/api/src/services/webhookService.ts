import { Request, Response } from 'express';
import Stripe from 'stripe';
import { env } from '@demo-saas/config';
import { prisma } from '@demo-saas/database';
import { logger } from '../utils/logger';
import { queues, QueueName } from '../queues';
import { WebhookIdempotencyService } from './webhookIdempotencyService';

// Stripe webhook handler
export const handleStripeWebhook = async (req: Request, res: Response) => {
  const sig = req.headers['stripe-signature'];

  if (!sig) {
    return res.status(400).json({ error: 'Stripe signature header is missing' });
  }

  if (!env.STRIPE_WEBHOOK_SECRET) {
    return res.status(500).json({ error: 'Stripe webhook secret is not configured' });
  }

  const stripe = new Stripe(env.STRIPE_SECRET_KEY, {
    apiVersion: '2025-09-30',
  });

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err: any) {
    logger.error(`Webhook Error: ${err.message}`);
    return res.status(400).json({ error: `Webhook Error: ${err.message}` });
  }

  // İdempotency kontrolü için webhook ID'sini kullan
  const webhookId = event.id;
  const idempotencyService = new WebhookIdempotencyService();
  const idempotencyKey = idempotencyService.generateIdempotencyKey(event.data.object, webhookId);

  // Bu webhook'un daha önce işlenip işlenmediğini kontrol et
  const isProcessed = await idempotencyService.isWebhookProcessed(idempotencyKey);

  if (isProcessed) {
    logger.info(`Webhook ${webhookId} already processed, skipping`);
    const result = await idempotencyService.getWebhookResult(idempotencyKey);
    return res.json({ received: true, idempotent: true, result });
  }

  // Webhook'u işleme kuyruğuna ekle
  try {
    // Webhook türüne göre işleme
    switch (event.type) {
      // Ödeme olayları
      case 'payment_intent.succeeded':
        await handlePaymentIntentSucceeded(event.data.object as Stripe.PaymentIntent);
        break;
      case 'payment_intent.payment_failed':
        await handlePaymentIntentFailed(event.data.object as Stripe.PaymentIntent);
        break;
      
      // Abonelik olayları
      case 'customer.subscription.created':
        await handleSubscriptionCreated(event.data.object as Stripe.Subscription);
        break;
      case 'customer.subscription.updated':
        await handleSubscriptionUpdated(event.data.object as Stripe.Subscription);
        break;
      case 'customer.subscription.deleted':
        await handleSubscriptionDeleted(event.data.object as Stripe.Subscription);
        break;
      case 'customer.subscription.trial_will_end':
        await handleSubscriptionTrialWillEnd(event.data.object as Stripe.Subscription);
        break;
      
      // Fatura olayları
      case 'invoice.payment_succeeded':
        await handleInvoicePaymentSucceeded(event.data.object as Stripe.Invoice);
        break;
      case 'invoice.payment_failed':
        await handleInvoicePaymentFailed(event.data.object as Stripe.Invoice);
        break;
      
      // Müşteri olayları
      case 'customer.created':
        await handleCustomerCreated(event.data.object as Stripe.Customer);
        break;
      case 'customer.updated':
        await handleCustomerUpdated(event.data.object as Stripe.Customer);
        break;
      case 'customer.deleted':
        await handleCustomerDeleted(event.data.object as Stripe.Customer);
        break;
      
      // Ürün ve fiyat olayları
      case 'product.created':
      case 'product.updated':
      case 'product.deleted':
      case 'price.created':
      case 'price.updated':
      case 'price.deleted':
        await handleProductPriceEvent(event);
        break;
      
      // İade olayları
      case 'charge.refunded':
      case 'refund.created':
      case 'refund.updated':
        await handleRefundEvent(event);
        break;
      
      default:
        logger.info(`Unhandled event type: ${event.type}`);
    }

    // Webhook'u işlenmiş olarak işaretle
    await idempotencyService.markWebhookProcessed(idempotencyKey, { 
      eventType: event.type, 
      processedAt: new Date().toISOString() 
    });
    
    logger.info(`Webhook processed: ${event.type} - ${webhookId}`);
    return res.json({ received: true });
  } catch (error: any) {
    logger.error(`Error processing webhook: ${error.message}`, { error, webhookId, eventType: event.type });
    
    // Webhook işleme hatası durumunda, daha sonra tekrar denemek için kuyruğa ekle
    await queues[QueueName.WEBHOOK].add(
      'process-webhook',
      {
        webhookId,
        eventType: event.type,
        eventData: event.data.object,
        retryCount: 0,
      },
      {
        attempts: 5,
        backoff: {
          type: 'exponential',
          delay: 60000, // 1 dakika
        },
        removeOnComplete: true,
        removeOnFail: false,
      }
    );
    
    // Webhook alındı olarak yanıt ver, işleme hatası olsa bile
    return res.json({ received: true });
  }
};

// Ödeme başarılı olduğunda
async function handlePaymentIntentSucceeded(paymentIntent: Stripe.PaymentIntent) {
  const { id, customer, amount, currency, metadata } = paymentIntent;
  
  logger.info(`Payment succeeded: ${id}`, { customer, amount, currency });
  
  // Metadata'dan tenant ID'yi al (eğer varsa)
  const tenantId = metadata?.tenantId;
  
  if (tenantId) {
    // Tenant'a özgü işlemler
    const organization = await prisma.organization.findUnique({
      where: { slug: tenantId },
    });
    
    if (organization) {
      // Ödeme kaydını oluştur
      // Aboneliği güncelle
      // E-posta bildirimlerini gönder
      
      // Audit log oluştur
      await prisma.auditLog.create({
        data: {
          organizationId: organization.id,
          action: 'PAYMENT_SUCCEEDED',
          resource: 'Payment',
          resourceId: id,
          metadata: {
            amount,
            currency,
            paymentIntentId: id,
          },
        },
      });
    }
  }
}

// Ödeme başarısız olduğunda
async function handlePaymentIntentFailed(paymentIntent: Stripe.PaymentIntent) {
  const { id, customer, amount, currency, metadata, last_payment_error } = paymentIntent;
  
  logger.error(`Payment failed: ${id}`, { 
    customer, 
    amount, 
    currency, 
    error: last_payment_error?.message 
  });
  
  // Metadata'dan tenant ID'yi al (eğer varsa)
  const tenantId = metadata?.tenantId;
  
  if (tenantId) {
    // Tenant'a özgü işlemler
    const organization = await prisma.organization.findUnique({
      where: { slug: tenantId },
    });
    
    if (organization) {
      // Ödeme hatası kaydını oluştur
      // Kullanıcıya bildirim gönder
      
      // E-posta gönderme kuyruğuna ekle
      await queues[QueueName.EMAIL].add(
        'payment-failed',
        {
          to: metadata?.email,
          subject: 'Ödeme Başarısız',
          template: 'payment-failed',
          templateData: {
            amount: (amount / 100).toFixed(2),
            currency: currency.toUpperCase(),
            errorMessage: last_payment_error?.message || 'Bilinmeyen hata',
          },
        },
        {
          attempts: 3,
          backoff: {
            type: 'exponential',
            delay: 60000, // 1 dakika
          },
        }
      );
      
      // Audit log oluştur
      await prisma.auditLog.create({
        data: {
          organizationId: organization.id,
          action: 'PAYMENT_FAILED',
          resource: 'Payment',
          resourceId: id,
          metadata: {
            amount,
            currency,
            paymentIntentId: id,
            errorMessage: last_payment_error?.message,
          },
        },
      });
    }
  }
}

// Yeni abonelik oluşturulduğunda
async function handleSubscriptionCreated(subscription: Stripe.Subscription) {
  const { id, customer, status, metadata, items } = subscription;
  
  logger.info(`Subscription created: ${id}`, { customer, status });
  
  // Metadata'dan tenant ID'yi al (eğer varsa)
  const tenantId = metadata?.tenantId;
  
  if (tenantId) {
    // Tenant'a özgü işlemler
    const organization = await prisma.organization.findUnique({
      where: { slug: tenantId },
    });
    
    if (organization) {
      // Plan ID'yi al
      const priceId = items.data[0]?.price.id;
      const planId = metadata?.planId;
      
      // Abonelik kaydını oluştur
      await prisma.subscription.create({
        data: {
          organizationId: organization.id,
          planId: planId || 'default_plan',
          status: mapStripeStatusToPrismaStatus(status),
          startDate: new Date(subscription.current_period_start * 1000),
          endDate: new Date(subscription.current_period_end * 1000),
          trialEndsAt: subscription.trial_end ? new Date(subscription.trial_end * 1000) : null,
          stripeCustomerId: typeof customer === 'string' ? customer : customer?.id,
          stripeSubscriptionId: id,
        },
      });
      
      // Audit log oluştur
      await prisma.auditLog.create({
        data: {
          organizationId: organization.id,
          action: 'SUBSCRIPTION_CREATED',
          resource: 'Subscription',
          resourceId: id,
          metadata: {
            status,
            priceId,
            planId,
          },
        },
      });
    }
  }
}

// Abonelik güncellendiğinde
async function handleSubscriptionUpdated(subscription: Stripe.Subscription) {
  const { id, customer, status, metadata } = subscription;
  
  logger.info(`Subscription updated: ${id}`, { customer, status });
  
  // Aboneliği veritabanında güncelle
  const existingSubscription = await prisma.subscription.findFirst({
    where: { stripeSubscriptionId: id },
  });
  
  if (existingSubscription) {
    await prisma.subscription.update({
      where: { id: existingSubscription.id },
      data: {
        status: mapStripeStatusToPrismaStatus(status),
        startDate: new Date(subscription.current_period_start * 1000),
        endDate: new Date(subscription.current_period_end * 1000),
        trialEndsAt: subscription.trial_end ? new Date(subscription.trial_end * 1000) : null,
      },
    });
    
    // Audit log oluştur
    await prisma.auditLog.create({
      data: {
        organizationId: existingSubscription.organizationId,
        action: 'SUBSCRIPTION_UPDATED',
        resource: 'Subscription',
        resourceId: id,
        metadata: {
          status,
          previousStatus: existingSubscription.status,
        },
      },
    });
  }
}

// Abonelik silindiğinde
async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
  const { id, customer, status } = subscription;
  
  logger.info(`Subscription deleted: ${id}`, { customer, status });
  
  // Aboneliği veritabanında güncelle
  const existingSubscription = await prisma.subscription.findFirst({
    where: { stripeSubscriptionId: id },
  });
  
  if (existingSubscription) {
    await prisma.subscription.update({
      where: { id: existingSubscription.id },
      data: {
        status: 'CANCELED',
        canceledAt: new Date(),
      },
    });
    
    // Audit log oluştur
    await prisma.auditLog.create({
      data: {
        organizationId: existingSubscription.organizationId,
        action: 'SUBSCRIPTION_DELETED',
        resource: 'Subscription',
        resourceId: id,
        metadata: {
          previousStatus: existingSubscription.status,
        },
      },
    });
  }
}

// Deneme süresi bitmek üzere olduğunda
async function handleSubscriptionTrialWillEnd(subscription: Stripe.Subscription) {
  const { id, customer, trial_end } = subscription;
  
  logger.info(`Subscription trial will end: ${id}`, { customer, trialEnd: trial_end });
  
  // Aboneliği veritabanında bul
  const existingSubscription = await prisma.subscription.findFirst({
    where: { stripeSubscriptionId: id },
    include: {
      organization: {
        include: {
          organizationUsers: {
            include: {
              user: true,
            },
          },
        },
      },
    },
  });
  
  if (existingSubscription) {
    // Tenant'ın kullanıcılarına e-posta gönder
    const users = existingSubscription.organization.organizationUsers.map(ou => ou.user);
    
    for (const user of users) {
      await queues[QueueName.EMAIL].add(
        'trial-ending',
        {
          to: user.email,
          subject: 'Deneme Süreniz Bitiyor',
          template: 'trial-ending',
          templateData: {
            name: user.name,
            organization: existingSubscription.organization.name,
            trialEndDate: new Date(trial_end! * 1000).toLocaleDateString('tr-TR'),
            daysLeft: Math.ceil((trial_end! * 1000 - Date.now()) / (1000 * 60 * 60 * 24)),
          },
        },
        {
          attempts: 3,
          backoff: {
            type: 'exponential',
            delay: 60000, // 1 dakika
          },
        }
      );
    }
    
    // Audit log oluştur
    await prisma.auditLog.create({
      data: {
        organizationId: existingSubscription.organizationId,
        action: 'SUBSCRIPTION_TRIAL_ENDING',
        resource: 'Subscription',
        resourceId: id,
        metadata: {
          trialEnd: trial_end,
        },
      },
    });
  }
}

// Fatura ödemesi başarılı olduğunda
async function handleInvoicePaymentSucceeded(invoice: Stripe.Invoice) {
  const { id, customer, subscription, total } = invoice;
  
  logger.info(`Invoice payment succeeded: ${id}`, { customer, subscription, total });
  
  // İlgili aboneliği bul
  if (subscription) {
    const existingSubscription = await prisma.subscription.findFirst({
      where: { stripeSubscriptionId: subscription as string },
    });
    
    if (existingSubscription) {
      // Fatura kaydını oluştur veya güncelle
      
      // Audit log oluştur
      await prisma.auditLog.create({
        data: {
          organizationId: existingSubscription.organizationId,
          action: 'INVOICE_PAYMENT_SUCCEEDED',
          resource: 'Invoice',
          resourceId: id,
          metadata: {
            total,
            subscriptionId: subscription,
          },
        },
      });
    }
  }
}

// Fatura ödemesi başarısız olduğunda
async function handleInvoicePaymentFailed(invoice: Stripe.Invoice) {
  const { id, customer, subscription, total } = invoice;
  
  logger.error(`Invoice payment failed: ${id}`, { customer, subscription, total });
  
  // İlgili aboneliği bul
  if (subscription) {
    const existingSubscription = await prisma.subscription.findFirst({
      where: { stripeSubscriptionId: subscription as string },
      include: {
        organization: {
          include: {
            organizationUsers: {
              include: {
                user: true,
              },
            },
          },
        },
      },
    });
    
    if (existingSubscription) {
      // Tenant'ın kullanıcılarına e-posta gönder
      const users = existingSubscription.organization.organizationUsers.map(ou => ou.user);
      
      for (const user of users) {
        await queues[QueueName.EMAIL].add(
          'invoice-payment-failed',
          {
            to: user.email,
            subject: 'Fatura Ödemesi Başarısız',
            template: 'invoice-payment-failed',
            templateData: {
              name: user.name,
              organization: existingSubscription.organization.name,
              invoiceId: id,
              amount: (total! / 100).toFixed(2),
              currency: invoice.currency.toUpperCase(),
            },
          },
          {
            attempts: 3,
            backoff: {
              type: 'exponential',
              delay: 60000, // 1 dakika
            },
          }
        );
      }
      
      // Audit log oluştur
      await prisma.auditLog.create({
        data: {
          organizationId: existingSubscription.organizationId,
          action: 'INVOICE_PAYMENT_FAILED',
          resource: 'Invoice',
          resourceId: id,
          metadata: {
            total,
            subscriptionId: subscription,
          },
        },
      });
    }
  }
}

// Müşteri oluşturulduğunda
async function handleCustomerCreated(customer: Stripe.Customer) {
  logger.info(`Customer created: ${customer.id}`);
  
  // Müşteri metadata'sından tenant ID'yi al (eğer varsa)
  const tenantId = customer.metadata?.tenantId;
  
  if (tenantId) {
    // Tenant'a özgü işlemler
    const organization = await prisma.organization.findUnique({
      where: { slug: tenantId },
    });
    
    if (organization) {
      // Stripe müşteri ID'sini kaydet
      // Bu ID'yi daha sonraki ödemeler ve abonelikler için kullanacağız
      
      // Audit log oluştur
      await prisma.auditLog.create({
        data: {
          organizationId: organization.id,
          action: 'CUSTOMER_CREATED',
          resource: 'Customer',
          resourceId: customer.id,
        },
      });
    }
  }
}

// Müşteri güncellendiğinde
async function handleCustomerUpdated(customer: Stripe.Customer) {
  logger.info(`Customer updated: ${customer.id}`);
  
  // Müşteri metadata'sından tenant ID'yi al (eğer varsa)
  const tenantId = customer.metadata?.tenantId;
  
  if (tenantId) {
    // Tenant'a özgü işlemler
    const organization = await prisma.organization.findUnique({
      where: { slug: tenantId },
    });
    
    if (organization) {
      // Müşteri bilgilerini güncelle
      
      // Audit log oluştur
      await prisma.auditLog.create({
        data: {
          organizationId: organization.id,
          action: 'CUSTOMER_UPDATED',
          resource: 'Customer',
          resourceId: customer.id,
        },
      });
    }
  }
}

// Müşteri silindiğinde
async function handleCustomerDeleted(customer: Stripe.Customer) {
  logger.info(`Customer deleted: ${customer.id}`);
  
  // Müşteri metadata'sından tenant ID'yi al (eğer varsa)
  const tenantId = customer.metadata?.tenantId;
  
  if (tenantId) {
    // Tenant'a özgü işlemler
    const organization = await prisma.organization.findUnique({
      where: { slug: tenantId },
    });
    
    if (organization) {
      // Stripe müşteri ID'sini temizle
      
      // Audit log oluştur
      await prisma.auditLog.create({
        data: {
          organizationId: organization.id,
          action: 'CUSTOMER_DELETED',
          resource: 'Customer',
          resourceId: customer.id,
        },
      });
    }
  }
}

// Ürün ve fiyat olaylarını işle
async function handleProductPriceEvent(event: Stripe.Event) {
  logger.info(`Product/Price event: ${event.type}`, { id: (event.data.object as any).id });
  
  // Ürün ve fiyat senkronizasyonu
  // Bu olaylar genellikle Stripe Dashboard'dan manuel olarak yapılan değişiklikleri yakalamak için kullanılır
}

// İade olaylarını işle
async function handleRefundEvent(event: Stripe.Event) {
  logger.info(`Refund event: ${event.type}`, { id: (event.data.object as any).id });
  
  // İade işlemlerini kaydet
  // İade durumuna göre müşteriye bildirim gönder
}

// Stripe abonelik durumunu Prisma abonelik durumuna dönüştür
function mapStripeStatusToPrismaStatus(status: string): 'ACTIVE' | 'CANCELED' | 'PAST_DUE' | 'TRIALING' | 'UNPAID' {
  switch (status) {
    case 'active':
      return 'ACTIVE';
    case 'canceled':
      return 'CANCELED';
    case 'past_due':
      return 'PAST_DUE';
    case 'trialing':
      return 'TRIALING';
    case 'unpaid':
      return 'UNPAID';
    default:
      return 'ACTIVE';
  }
}
