import crypto from 'crypto';
import { env } from '@demo-saas/config';
import { prisma } from '@demo-saas/database';
import { logger } from '../utils/logger';
import axios from 'axios';

// PayTR API URL'leri
const PAYTR_API_URL = 'https://www.paytr.com/odeme/api';
const PAYTR_IFRAME_URL = 'https://www.paytr.com/odeme/guvenli/iframe_token';

// PayTR entegrasyonu
export class PayTRClient {
  private merchantId: string;
  private merchantKey: string;
  private merchantSalt: string;

  constructor() {
    // Ortam değişkenlerinden PayTR bilgilerini al
    this.merchantId = process.env.PAYTR_MERCHANT_ID || '';
    this.merchantKey = process.env.PAYTR_MERCHANT_KEY || '';
    this.merchantSalt = process.env.PAYTR_MERCHANT_SALT || '';

    // PayTR bilgileri eksikse uyarı logla
    if (!this.merchantId || !this.merchantKey || !this.merchantSalt) {
      logger.warn('PayTR credentials are missing. PayTR integration will not work.');
    }
  }

  /**
   * PayTR iframe token oluştur
   */
  async createIframeToken(params: {
    orderId: string;
    amount: number; // Kuruş cinsinden (örn. 100.50 TL için 10050)
    basketItems: Array<{
      name: string;
      price: number; // Kuruş cinsinden
      quantity: number;
    }>;
    email: string;
    successUrl: string;
    failUrl: string;
    userName?: string;
    userAddress?: string;
    userPhone?: string;
    userIp: string;
    merchantOid?: string;
    currency?: 'TL' | 'EUR' | 'USD';
    installmentCount?: number;
    nonThreeD?: number;
    lang?: 'tr' | 'en';
    testMode?: number;
  }) {
    try {
      // PayTR bilgileri eksikse mock kullan
      if (!this.merchantId || !this.merchantKey || !this.merchantSalt) {
        logger.info(`Using MOCK PayTR iframe token for order ${params.orderId}`);
        const mockToken = `mock_token_${Date.now()}`;
        return {
          token: mockToken,
          iframeUrl: `https://www.paytr.com/odeme/guvenli/${mockToken}`,
          merchantOid: params.merchantOid || `MOCK-SP${Date.now()}`,
          isMock: true
        };
      }

      // Gerekli parametreleri kontrol et
      if (!params.orderId || !params.amount || !params.basketItems || !params.email || !params.successUrl || !params.failUrl || !params.userIp) {
        throw new Error('Missing required parameters');
      }

      // Sipariş ID'si oluştur (eğer sağlanmadıysa)
      const merchantOid = params.merchantOid || `SP${Date.now()}`;

      // Sepet JSON'ını oluştur
      const basketItems = params.basketItems.map(item => {
        return [item.name, item.price, item.quantity];
      });
      const basketStr = JSON.stringify(basketItems);

      // PayTR için gerekli parametreleri hazırla
      const paytrParams = {
        merchant_id: this.merchantId,
        user_ip: params.userIp,
        merchant_oid: merchantOid,
        email: params.email,
        payment_amount: params.amount, // Kuruş cinsinden
        currency: params.currency || 'TL',
        user_basket: basketStr,
        debug_on: process.env.NODE_ENV === 'development' ? '1' : '0',
        test_mode: params.testMode || (process.env.NODE_ENV === 'development' ? '1' : '0'),
        no_installment: params.installmentCount ? '0' : '1',
        max_installment: params.installmentCount || '0',
        user_name: params.userName || '',
        user_address: params.userAddress || '',
        user_phone: params.userPhone || '',
        merchant_ok_url: params.successUrl,
        merchant_fail_url: params.failUrl,
        timeout_limit: '30', // 30 dakika
        lang: params.lang || 'tr',
        non_3d: params.nonThreeD || '0',
      };

      // Hash oluştur
      const hashStr = `${this.merchantId}${params.userIp}${merchantOid}${params.email}${params.amount}${basketStr}${params.nonThreeD || '0'}${params.installmentCount || '0'}${params.currency || 'TL'}${params.testMode || '0'}${this.merchantSalt}`;
      const paytrToken = Buffer.from(hashStr, 'utf8').toString('base64');
      const token = crypto.createHmac('sha256', this.merchantKey).update(paytrToken).digest('base64');

      // PayTR API'ye istek gönder
      const response = await axios.post(PAYTR_IFRAME_URL, {
        ...paytrParams,
        paytr_token: token,
      }, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      });

      // API yanıtını kontrol et
      if (response.data.status === 'success') {
        logger.info(`PayTR iframe token created for order ${params.orderId}`, { merchantOid });
        return {
          token: response.data.token,
          iframeUrl: `https://www.paytr.com/odeme/guvenli/${response.data.token}`,
          merchantOid,
        };
      } else {
        logger.error(`PayTR iframe token creation failed: ${response.data.reason}`, { merchantOid });
        throw new Error(`PayTR error: ${response.data.reason}`);
      }
    } catch (error: any) {
      logger.error(`Error creating PayTR iframe token: ${error.message}`, { error });
      throw error;
    }
  }

  /**
   * PayTR webhook doğrulama
   */
  verifyWebhook(body: any): boolean {
    try {
      // PayTR bilgileri eksikse mock kabul et (sadece 'success' ise)
      if (!this.merchantId || !this.merchantKey || !this.merchantSalt) {
        logger.info(`Validating MOCK PayTR webhook for order ${body.merchant_oid}`);
        return body.status === 'success';
      }

      // Gerekli parametreleri kontrol et
      if (!body.merchant_oid || !body.status || !body.total_amount || !body.hash) {
        return false;
      }

      // Hash oluştur
      const hashStr = `${body.merchant_oid}${this.merchantSalt}${body.status}${body.total_amount}`;
      const hash = crypto.createHmac('sha256', this.merchantKey).update(hashStr).digest('base64');

      // Hash doğrula
      return hash === body.hash;
    } catch (error: any) {
      logger.error(`Error verifying PayTR webhook: ${error.message}`, { error });
      return false;
    }
  }

  /**
   * PayTR ödeme sorgula
   */
  async checkPayment(merchantOid: string) {
    try {
      // PayTR bilgileri eksikse mock yanıt dön
      if (!this.merchantId || !this.merchantKey || !this.merchantSalt) {
        logger.info(`MOCK PayTR check for order ${merchantOid}`);
        return {
          status: 'success',
          paymentStatus: 'success',
          paymentAmount: '1000',
          paymentType: 'card',
          installmentCount: '0',
          currency: 'TL',
        };
      }

      // Hash oluştur
      const hashStr = `${this.merchantId}${merchantOid}${this.merchantSalt}`;
      const paytrToken = Buffer.from(hashStr, 'utf8').toString('base64');
      const token = crypto.createHmac('sha256', this.merchantKey).update(paytrToken).digest('base64');

      // PayTR API'ye istek gönder
      const response = await axios.post(PAYTR_API_URL, {
        merchant_id: this.merchantId,
        merchant_oid: merchantOid,
        paytr_token: token,
      }, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      });

      // API yanıtını kontrol et
      if (response.data.status === 'success') {
        logger.info(`PayTR payment check successful for merchant_oid ${merchantOid}`);
        return {
          status: response.data.status,
          paymentStatus: response.data.payment_status,
          paymentAmount: response.data.payment_amount,
          paymentType: response.data.payment_type,
          installmentCount: response.data.installment_count,
          currency: response.data.currency,
        };
      } else {
        logger.error(`PayTR payment check failed: ${response.data.reason}`, { merchantOid });
        throw new Error(`PayTR error: ${response.data.reason}`);
      }
    } catch (error: any) {
      logger.error(`Error checking PayTR payment: ${error.message}`, { error, merchantOid });
      throw error;
    }
  }

  /**
   * PayTR iade işlemi
   */
  async refund(params: {
    merchantOid: string;
    amount: number; // Kuruş cinsinden
    refundReason?: string;
  }) {
    try {
      // PayTR bilgileri eksikse mock iade yap
      if (!this.merchantId || !this.merchantKey || !this.merchantSalt) {
        logger.info(`MOCK PayTR refund for order ${params.merchantOid}`);
        return {
          status: 'success',
          refundAmount: params.amount,
        };
      }

      // Hash oluştur
      const hashStr = `${this.merchantId}${params.merchantOid}${params.amount}${this.merchantSalt}`;
      const paytrToken = Buffer.from(hashStr, 'utf8').toString('base64');
      const token = crypto.createHmac('sha256', this.merchantKey).update(paytrToken).digest('base64');

      // PayTR API'ye istek gönder
      const response = await axios.post(`${PAYTR_API_URL}/refund`, {
        merchant_id: this.merchantId,
        merchant_oid: params.merchantOid,
        return_amount: params.amount,
        refund_reason: params.refundReason || 'Customer request',
        paytr_token: token,
      }, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      });

      // API yanıtını kontrol et
      if (response.data.status === 'success') {
        logger.info(`PayTR refund successful for merchant_oid ${params.merchantOid}`, { amount: params.amount });
        return {
          status: 'success',
          refundAmount: params.amount,
        };
      } else {
        logger.error(`PayTR refund failed: ${response.data.reason}`, { merchantOid: params.merchantOid });
        throw new Error(`PayTR error: ${response.data.reason}`);
      }
    } catch (error: any) {
      logger.error(`Error processing PayTR refund: ${error.message}`, { error, merchantOid: params.merchantOid });
      throw error;
    }
  }
}

// PayTR client örneğini dışa aktar
export const paytrClient = new PayTRClient();
