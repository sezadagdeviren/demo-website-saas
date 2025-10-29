import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { paytrService } from '../services/paytrService';
import { AppError } from '../middleware/errorHandler';
import { prisma } from '@demo-saas/database';
import { logger } from '../utils/logger';
import { queues, QueueName } from '../queues';

// Validation schemas
const createPaymentSchema = z.object({
  orderId: z.string(),
  amount: z.number().positive(),
  basketItems: z.array(
    z.object({
      name: z.string(),
      price: z.number().positive(),
      quantity: z.number().positive(),
    })
  ),
  email: z.string().email(),
  successUrl: z.string().url(),
  failUrl: z.string().url(),
  userName: z.string().optional(),
  userAddress: z.string().optional(),
  userPhone: z.string().optional(),
  currency: z.enum(['TL', 'EUR', 'USD']).default('TL'),
  installmentCount: z.number().min(0).max(12).optional(),
  nonThreeD: z.number().min(0).max(1).optional(),
  lang: z.enum(['tr', 'en']).default('tr'),
  testMode: z.number().min(0).max(1).optional(),
});

/**
 * PayTR iframe token oluştur
 */
export const createPayment = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    // Validate request body
    const validatedData = createPaymentSchema.parse(req.body);
    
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
    
    // Kullanıcı IP adresini al
    const userIp = req.headers['x-forwarded-for']?.toString() || 
                  req.socket.remoteAddress || 
                  '127.0.0.1';
    
    // PayTR iframe token oluştur
    const paytrResponse = await paytrService.createIframeToken({
      ...validatedData,
      userIp,
    });
    
    // Ödeme kaydı oluştur
    // Bu kısım gerçek bir uygulamada veritabanında saklanmalıdır
    
    // Audit log oluştur
    await prisma.auditLog.create({
      data: {
        organizationId: req.organizationId,
        userId: req.userId,
        action: 'PAYMENT_INITIATED',
        resource: 'Payment',
        resourceId: validatedData.orderId,
        metadata: {
          provider: 'PayTR',
          amount: validatedData.amount,
          currency: validatedData.currency,
          merchantOid: paytrResponse.merchantOid,
        },
      },
    });
    
    res.status(200).json({
      status: 'success',
      data: {
        token: paytrResponse.token,
        iframeUrl: paytrResponse.iframeUrl,
        merchantOid: paytrResponse.merchantOid,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PayTR webhook handler
 */
export const handleWebhook = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    // Webhook doğrulama
    const isValid = paytrService.verifyWebhook(req.body);
    
    if (!isValid) {
      logger.error('Invalid PayTR webhook signature');
      return res.status(400).send('PAYTR_ERROR');
    }
    
    const { merchant_oid, status, total_amount } = req.body;
    
    // İdempotency kontrolü için webhook ID'sini kullan
    const idempotencyKey = `paytr_webhook_${merchant_oid}_${status}`;
    
    // Redis'te bu webhook'un daha önce işlenip işlenmediğini kontrol et
    const redisClient = queues[QueueName.WEBHOOK].client;
    const processed = await redisClient.get(idempotencyKey);
    
    if (processed) {
      logger.info(`PayTR webhook ${merchant_oid} already processed, skipping`);
      return res.send('OK');
    }
    
    // Ödeme durumunu kontrol et
    if (status === 'success') {
      // Ödeme başarılı
      logger.info(`PayTR payment successful for merchant_oid ${merchant_oid}`, { amount: total_amount });
      
      // Burada ödeme başarılı olduğunda yapılacak işlemler
      // Örneğin, sipariş durumunu güncelleme, abonelik oluşturma, vb.
      
      // E-posta gönderme kuyruğuna ekle
      await queues[QueueName.EMAIL].add(
        'payment-success',
        {
          to: req.body.email,
          subject: 'Ödeme Başarılı',
          template: 'payment-success',
          templateData: {
            amount: (parseInt(total_amount) / 100).toFixed(2),
            currency: 'TL',
            orderId: merchant_oid,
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
    } else {
      // Ödeme başarısız
      logger.error(`PayTR payment failed for merchant_oid ${merchant_oid}`, { amount: total_amount });
      
      // Burada ödeme başarısız olduğunda yapılacak işlemler
      // Örneğin, sipariş durumunu güncelleme, kullanıcıya bildirim gönderme, vb.
      
      // E-posta gönderme kuyruğuna ekle
      await queues[QueueName.EMAIL].add(
        'payment-failed',
        {
          to: req.body.email,
          subject: 'Ödeme Başarısız',
          template: 'payment-failed',
          templateData: {
            amount: (parseInt(total_amount) / 100).toFixed(2),
            currency: 'TL',
            orderId: merchant_oid,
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
    
    // Webhook'u işlenmiş olarak işaretle (30 dakika TTL ile)
    await redisClient.set(idempotencyKey, 'processed', 'EX', 30 * 60);
    
    // PayTR'ye başarılı yanıt gönder
    res.send('OK');
  } catch (error) {
    logger.error(`Error processing PayTR webhook: ${(error as Error).message}`);
    // PayTR'ye hata yanıtı gönder
    res.status(500).send('PAYTR_ERROR');
  }
};

/**
 * Ödeme durumunu kontrol et
 */
export const checkPayment = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { merchantOid } = req.params;
    
    if (!merchantOid) {
      return next(new AppError('Merchant OID is required', 400));
    }
    
    // Tenant ID ve kullanıcı kontrolü
    if (!req.tenantId || !req.userId || !req.organizationId) {
      return next(new AppError('Authentication and tenant identification required', 401));
    }
    
    // Ödeme durumunu kontrol et
    const paymentStatus = await paytrService.checkPayment(merchantOid);
    
    res.status(200).json({
      status: 'success',
      data: paymentStatus,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * İade işlemi
 */
export const refundPayment = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { merchantOid } = req.params;
    const { amount, refundReason } = req.body;
    
    if (!merchantOid || !amount) {
      return next(new AppError('Merchant OID and amount are required', 400));
    }
    
    // Tenant ID ve kullanıcı kontrolü
    if (!req.tenantId || !req.userId || !req.organizationId) {
      return next(new AppError('Authentication and tenant identification required', 401));
    }
    
    // İade işlemi
    const refundResult = await paytrService.refund({
      merchantOid,
      amount,
      refundReason,
    });
    
    // Audit log oluştur
    await prisma.auditLog.create({
      data: {
        organizationId: req.organizationId,
        userId: req.userId,
        action: 'PAYMENT_REFUNDED',
        resource: 'Payment',
        resourceId: merchantOid,
        metadata: {
          provider: 'PayTR',
          amount,
          refundReason,
        },
      },
    });
    
    res.status(200).json({
      status: 'success',
      data: refundResult,
    });
  } catch (error) {
    next(error);
  }
};
