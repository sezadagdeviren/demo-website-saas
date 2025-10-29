import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { paymentService } from '../services/paymentService';
import { AppError } from '../middleware/errorHandler';
import { prisma } from '@demo-saas/database';

// Validation schemas
const createPaymentIntentSchema = z.object({
  amount: z.number().positive(),
  currency: z.string().min(3).max(3),
  description: z.string().optional(),
});

const createSubscriptionSchema = z.object({
  priceId: z.string(),
  planId: z.string(),
  trialDays: z.number().optional(),
});

const attachPaymentMethodSchema = z.object({
  paymentMethodId: z.string(),
});

/**
 * Ödeme niyeti (payment intent) oluştur
 */
export const createPaymentIntent = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    // Validate request body
    const validatedData = createPaymentIntentSchema.parse(req.body);
    
    // Tenant ID ve kullanıcı kontrolü
    if (!req.tenantId || !req.userId || !req.organizationId) {
      return next(new AppError('Authentication and tenant identification required', 401));
    }
    
    // Organizasyon bilgilerini al
    const organization = await prisma.organization.findUnique({
      where: { id: req.organizationId },
    });
    
    if (!organization) {
      return next(new AppError('Organization not found', 404));
    }
    
    // Stripe customer ID'yi al veya oluştur
    let stripeCustomerId: string;
    
    // Aktif aboneliği kontrol et
    const subscription = await prisma.subscription.findFirst({
      where: { 
        organizationId: req.organizationId,
        status: { in: ['ACTIVE', 'TRIALING'] }
      },
      orderBy: { createdAt: 'desc' },
    });
    
    if (subscription?.stripeCustomerId) {
      stripeCustomerId = subscription.stripeCustomerId;
    } else {
      // Kullanıcı bilgilerini al
      const user = await prisma.user.findUnique({
        where: { id: req.userId },
      });
      
      if (!user) {
        return next(new AppError('User not found', 404));
      }
      
      // Yeni Stripe müşterisi oluştur
      const customer = await paymentService.createStripeCustomer(
        user.email,
        user.name || user.email,
        req.tenantId
      );
      
      stripeCustomerId = customer.id;
    }
    
    // Payment intent oluştur
    const paymentIntent = await paymentService.createPaymentIntent(
      validatedData.amount,
      validatedData.currency,
      stripeCustomerId,
      req.tenantId,
      {
        description: validatedData.description || 'Payment for services',
        email: req.body.email,
      }
    );
    
    res.status(200).json({
      status: 'success',
      data: {
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Abonelik oluştur
 */
export const createSubscription = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    // Validate request body
    const validatedData = createSubscriptionSchema.parse(req.body);
    
    // Tenant ID ve kullanıcı kontrolü
    if (!req.tenantId || !req.userId || !req.organizationId) {
      return next(new AppError('Authentication and tenant identification required', 401));
    }
    
    // Organizasyon bilgilerini al
    const organization = await prisma.organization.findUnique({
      where: { id: req.organizationId },
    });
    
    if (!organization) {
      return next(new AppError('Organization not found', 404));
    }
    
    // Kullanıcı bilgilerini al
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
    });
    
    if (!user) {
      return next(new AppError('User not found', 404));
    }
    
    // Stripe customer ID'yi al veya oluştur
    let stripeCustomerId: string;
    
    // Aktif aboneliği kontrol et
    const existingSubscription = await prisma.subscription.findFirst({
      where: { 
        organizationId: req.organizationId,
        status: { in: ['ACTIVE', 'TRIALING'] }
      },
      orderBy: { createdAt: 'desc' },
    });
    
    if (existingSubscription?.stripeCustomerId) {
      stripeCustomerId = existingSubscription.stripeCustomerId;
      
      // Mevcut bir abonelik varsa iptal et
      if (existingSubscription.stripeSubscriptionId) {
        await paymentService.cancelSubscription(existingSubscription.stripeSubscriptionId);
      }
    } else {
      // Yeni Stripe müşterisi oluştur
      const customer = await paymentService.createStripeCustomer(
        user.email,
        user.name || user.email,
        req.tenantId
      );
      
      stripeCustomerId = customer.id;
    }
    
    // Abonelik oluştur
    const subscription = await paymentService.createSubscription(
      stripeCustomerId,
      validatedData.priceId,
      req.tenantId,
      validatedData.planId,
      validatedData.trialDays
    );
    
    // Veritabanında abonelik kaydını oluştur veya güncelle
    if (existingSubscription) {
      await prisma.subscription.update({
        where: { id: existingSubscription.id },
        data: {
          planId: validatedData.planId,
          status: subscription.status === 'trialing' ? 'TRIALING' : 'ACTIVE',
          startDate: new Date(subscription.current_period_start * 1000),
          endDate: new Date(subscription.current_period_end * 1000),
          trialEndsAt: subscription.trial_end ? new Date(subscription.trial_end * 1000) : null,
          stripeSubscriptionId: subscription.id,
        },
      });
    } else {
      await prisma.subscription.create({
        data: {
          organizationId: req.organizationId,
          planId: validatedData.planId,
          status: subscription.status === 'trialing' ? 'TRIALING' : 'ACTIVE',
          startDate: new Date(subscription.current_period_start * 1000),
          endDate: new Date(subscription.current_period_end * 1000),
          trialEndsAt: subscription.trial_end ? new Date(subscription.trial_end * 1000) : null,
          stripeCustomerId: stripeCustomerId,
          stripeSubscriptionId: subscription.id,
        },
      });
    }
    
    // Audit log oluştur
    await prisma.auditLog.create({
      data: {
        organizationId: req.organizationId,
        userId: req.userId,
        action: 'SUBSCRIPTION_CREATED',
        resource: 'Subscription',
        resourceId: subscription.id,
        metadata: {
          planId: validatedData.planId,
          priceId: validatedData.priceId,
          status: subscription.status,
        },
      },
    });
    
    res.status(200).json({
      status: 'success',
      data: {
        subscriptionId: subscription.id,
        status: subscription.status,
        currentPeriodEnd: subscription.current_period_end,
        trialEnd: subscription.trial_end,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Aboneliği iptal et
 */
export const cancelSubscription = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    // Tenant ID ve kullanıcı kontrolü
    if (!req.tenantId || !req.userId || !req.organizationId) {
      return next(new AppError('Authentication and tenant identification required', 401));
    }
    
    // Aktif aboneliği kontrol et
    const subscription = await prisma.subscription.findFirst({
      where: { 
        organizationId: req.organizationId,
        status: { in: ['ACTIVE', 'TRIALING'] }
      },
      orderBy: { createdAt: 'desc' },
    });
    
    if (!subscription || !subscription.stripeSubscriptionId) {
      return next(new AppError('No active subscription found', 404));
    }
    
    // Aboneliği iptal et
    const canceledSubscription = await paymentService.cancelSubscription(subscription.stripeSubscriptionId);
    
    // Veritabanında abonelik kaydını güncelle
    await prisma.subscription.update({
      where: { id: subscription.id },
      data: {
        status: 'CANCELED',
        canceledAt: new Date(),
      },
    });
    
    // Audit log oluştur
    await prisma.auditLog.create({
      data: {
        organizationId: req.organizationId,
        userId: req.userId,
        action: 'SUBSCRIPTION_CANCELED',
        resource: 'Subscription',
        resourceId: subscription.id,
      },
    });
    
    res.status(200).json({
      status: 'success',
      data: {
        subscriptionId: canceledSubscription.id,
        status: canceledSubscription.status,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Ödeme yöntemi ekle
 */
export const attachPaymentMethod = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    // Validate request body
    const validatedData = attachPaymentMethodSchema.parse(req.body);
    
    // Tenant ID ve kullanıcı kontrolü
    if (!req.tenantId || !req.userId || !req.organizationId) {
      return next(new AppError('Authentication and tenant identification required', 401));
    }
    
    // Stripe customer ID'yi al
    const subscription = await prisma.subscription.findFirst({
      where: { 
        organizationId: req.organizationId
      },
      orderBy: { createdAt: 'desc' },
    });
    
    if (!subscription?.stripeCustomerId) {
      return next(new AppError('No customer found', 404));
    }
    
    // Ödeme yöntemini ekle
    await paymentService.attachPaymentMethod(
      subscription.stripeCustomerId,
      validatedData.paymentMethodId
    );
    
    // Audit log oluştur
    await prisma.auditLog.create({
      data: {
        organizationId: req.organizationId,
        userId: req.userId,
        action: 'PAYMENT_METHOD_ATTACHED',
        resource: 'PaymentMethod',
        resourceId: validatedData.paymentMethodId,
      },
    });
    
    res.status(200).json({
      status: 'success',
      data: {
        paymentMethodId: validatedData.paymentMethodId,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Müşteri portalı oturumu oluştur
 */
export const createBillingPortalSession = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    // Tenant ID ve kullanıcı kontrolü
    if (!req.tenantId || !req.userId || !req.organizationId) {
      return next(new AppError('Authentication and tenant identification required', 401));
    }
    
    // Return URL
    const returnUrl = req.body.returnUrl || `${req.headers.origin || ''}/settings/billing`;
    
    // Stripe customer ID'yi al
    const subscription = await prisma.subscription.findFirst({
      where: { 
        organizationId: req.organizationId
      },
      orderBy: { createdAt: 'desc' },
    });
    
    if (!subscription?.stripeCustomerId) {
      return next(new AppError('No customer found', 404));
    }
    
    // Müşteri portalı oturumu oluştur
    const session = await paymentService.createBillingPortalSession(
      subscription.stripeCustomerId,
      returnUrl
    );
    
    res.status(200).json({
      status: 'success',
      data: {
        url: session.url,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Checkout session oluştur
 */
export const createCheckoutSession = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    // Tenant ID ve kullanıcı kontrolü
    if (!req.tenantId || !req.userId || !req.organizationId) {
      return next(new AppError('Authentication and tenant identification required', 401));
    }
    
    const { priceId } = req.body;
    
    if (!priceId) {
      return next(new AppError('Price ID is required', 400));
    }
    
    // Success ve cancel URL'leri
    const successUrl = req.body.successUrl || `${req.headers.origin || ''}/settings/billing/success`;
    const cancelUrl = req.body.cancelUrl || `${req.headers.origin || ''}/settings/billing/cancel`;
    
    // Stripe customer ID'yi al veya oluştur
    let stripeCustomerId: string;
    
    // Aktif aboneliği kontrol et
    const subscription = await prisma.subscription.findFirst({
      where: { 
        organizationId: req.organizationId
      },
      orderBy: { createdAt: 'desc' },
    });
    
    if (subscription?.stripeCustomerId) {
      stripeCustomerId = subscription.stripeCustomerId;
    } else {
      // Kullanıcı bilgilerini al
      const user = await prisma.user.findUnique({
        where: { id: req.userId },
      });
      
      if (!user) {
        return next(new AppError('User not found', 404));
      }
      
      // Yeni Stripe müşterisi oluştur
      const customer = await paymentService.createStripeCustomer(
        user.email,
        user.name || user.email,
        req.tenantId
      );
      
      stripeCustomerId = customer.id;
    }
    
    // Checkout session oluştur
    const session = await paymentService.createCheckoutSession(
      stripeCustomerId,
      priceId,
      successUrl,
      cancelUrl
    );
    
    res.status(200).json({
      status: 'success',
      data: {
        sessionId: session.id,
        url: session.url,
      },
    });
  } catch (error) {
    next(error);
  }
};
