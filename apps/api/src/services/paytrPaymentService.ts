import { PaymentStatus, PaymentMethod, prisma } from '@demo-saas/database';
import { paytrClient } from './paytrClient';
import { logger } from '../utils/logger';
import { provisioningService } from './provisioningService';

export interface CreatePaymentInput {
    siteId?: string;
    templateId?: string;
    hostingPlanId?: string;
    subscriptionId?: string;
    amount: number;
    currency?: string;
    description?: string;
    userEmail: string;
    userName: string;
    userPhone?: string;
    userAddress?: string;
    userId: string;
    metadata?: any;
}

export interface PayTRIframeRequest {
    merchant_id: string;
    user_ip: string;
    merchant_oid: string;
    email: string;
    payment_amount: string;
    user_basket: string;
    user_name: string;
    user_address: string;
    user_phone: string;
    merchant_ok_url: string;
    merchant_fail_url: string;
    timeout_limit: string;
    debug_on: string;
    test_mode: string;
    no_installment: string;
    max_installment: string;
    currency: string;
    paytr_token: string;
}

export interface PayTRCallbackData {
    merchant_oid: string;
    status: string;
    total_amount: string;
    hash: string;
    failed_reason_code?: string;
    failed_reason_msg?: string;
    test_mode: string;
    payment_type: string;
    currency: string;
    payment_amount: string;
}

/**
 * PayTR Payment Service
 * Handles payment creation, tracking, and invoice generation
 */
export class PayTRPaymentService {
    constructor() {
    }

    /**
     * Create a new payment and generate PayTR iframe token
     */
    async createPayment(input: CreatePaymentInput, userIp: string) {
        const {
            siteId,
            templateId,
            hostingPlanId,
            subscriptionId,
            userId,
            amount,
            currency = 'TRY',
            description,
            userEmail,
            userName,
            userPhone = '0000000000',
            userAddress = 'Türkiye',
            metadata: inputMetadata = {},
        } = input;

        // Create payment record
        const merchantOid = `PAY-${Date.now()}-${Math.random().toString(36).substring(7)}`;

        const payment = await prisma.payment.create({
            data: {
                userId,
                siteId,
                templateId,
                hostingPlanId,
                subscriptionId,
                amount,
                currency,
                status: PaymentStatus.PENDING,
                method: PaymentMethod.CREDIT_CARD,
                provider: 'paytr',
                providerPaymentId: merchantOid,
                description: description || 'Site Purchase',
                metadata: {
                    userEmail,
                    userName,
                    userPhone,
                    userIp,
                    ...inputMetadata,
                },
            },
            include: {
                user: true,
                site: true,
                template: true,
                hostingPlan: true,
            },
        });

        // Generate PayTR iframe token using the client
        const result = await paytrClient.createIframeToken({
            orderId: merchantOid,
            amount: amount,
            basketItems: [
                {
                    name: description || 'Site Purchase',
                    price: Math.round(amount * 100), // Convert to cents
                    quantity: 1,
                }
            ],
            email: userEmail,
            userName: userName,
            userPhone: userPhone,
            userAddress: userAddress,
            userIp: userIp,
            currency: currency as any,
            successUrl: process.env.PAYTR_OK_URL || 'http://localhost:3000/payment/success',
            failUrl: process.env.PAYTR_FAIL_URL || 'http://localhost:3000/payment/fail',
        });

        const iframeToken = result.token;

        return {
            payment,
            iframeToken,
            merchantOid,
        };
    }



    /**
     * Handle PayTR IPN (Instant Payment Notification) callback
     */
    async handlePayTRCallback(callbackData: PayTRCallbackData): Promise<boolean> {
        const { merchant_oid, status } = callbackData;

        // Verify hash using client
        if (!paytrClient.verifyWebhook(callbackData)) {
            console.error('PayTR callback hash verification failed');
            return false;
        }

        // Find payment
        const payment = await prisma.payment.findFirst({
            where: {
                providerPaymentId: merchant_oid,
            },
            include: {
                site: true,
                user: true,
            },
        });

        if (!payment) {
            console.error(`Payment not found: ${merchant_oid}`);
            return false;
        }

        // Update payment status
        if (status === 'success') {
            await this.markPaymentAsCompleted(payment.id, {
                transactionId: merchant_oid,
                metadata: callbackData,
            });

            // If payment is for a site, activate it
            if (payment.siteId) {
                await this.activateSiteAfterPayment(payment.siteId, payment);
            }

            return true;
        } else {
            await prisma.payment.update({
                where: { id: payment.id },
                data: {
                    status: PaymentStatus.FAILED,
                    metadata: {
                        ...((payment.metadata as any) || {}),
                        failureReason: callbackData.failed_reason_msg,
                        failureCode: callbackData.failed_reason_code,
                    },
                },
            });

            return false;
        }
    }

    /**
     * Mark payment as completed
     */
    async markPaymentAsCompleted(
        paymentId: string,
        details: {
            transactionId: string;
            metadata?: any;
        }
    ) {
        const payment = await prisma.payment.update({
            where: { id: paymentId },
            data: {
                status: PaymentStatus.COMPLETED,
                paidAt: new Date(),
                providerPaymentId: details.transactionId,
                metadata: {
                    ...details.metadata,
                },
            },
            include: {
                user: true,
                site: true,
            },
        });

        // Generate invoice number
        const invoiceNumber = await this.generateInvoiceNumber();

        await prisma.payment.update({
            where: { id: paymentId },
            data: {
                invoiceNumber,
            },
        });

        return payment;
    }

    /**
     * Activate site after successful payment
     */
    private async activateSiteAfterPayment(siteId: string | null, payment: any) {
        let currentSiteId = siteId;

        // If no siteId exists (New Purchase), create the site first
        if (!currentSiteId) {
            const metadata = (payment.metadata as any) || {};
            const domainName = metadata.domain || `site-${Date.now()}.local`;
            const slug = domainName.split('.')[0];

            logger.info(`Creating initial site for payment ${payment.id} using template ${payment.templateId}`);

            const newSite = await prisma.site.create({
                data: {
                    userId: payment.userId,
                    templateId: payment.templateId || 'template_landing', // Fallback to a default if missing
                    hostingPlanId: payment.hostingPlanId,
                    name: metadata.siteName || `Site ${slug}`,
                    slug: slug,
                    environment: 'PRODUCTION',
                    status: 'ACTIVE',
                    hostingProvider: 'PLATFORM'
                }
            });

            currentSiteId = newSite.id;

            // Link payment to the new site
            await prisma.payment.update({
                where: { id: payment.id },
                data: { siteId: currentSiteId }
            });
        }

        await prisma.site.update({
            where: { id: currentSiteId },
            data: {
                environment: 'PRODUCTION',
                status: 'ACTIVE',
            },
        });

        // Trigger provisioning if scenario exists in metadata
        const metadata = (payment.metadata as any) || {};
        const domain = metadata.domain;

        // Determine scenario if not explicitly provided
        let scenario = metadata.purchaseScenario;
        if (!scenario && domain) {
            scenario = 'DOMAIN_AND_HOSTING'; // Default for marketplace purchases
        }

        if (scenario && domain) {
            try {
                logger.info(`Triggering provisioning for site ${currentSiteId} with scenario ${scenario}`);
                await provisioningService.handlePurchaseScenario({
                    scenario: scenario,
                    domain: domain,
                    siteId: currentSiteId,
                    userId: payment.userId,
                    hostingPlanId: payment.hostingPlanId
                });
            } catch (error) {
                logger.error('Failed to trigger provisioning after payment:', error);
            }
        }
    }

    /**
     * Get payment by ID
     */
    async getPayment(paymentId: string) {
        return prisma.payment.findUnique({
            where: { id: paymentId },
            include: {
                user: true,
                site: true,
                subscription: true,
            },
        });
    }

    /**
     * Get payment by merchant order ID
     */
    async getPaymentByMerchantOid(merchantOid: string) {
        return prisma.payment.findFirst({
            where: {
                providerPaymentId: merchantOid,
            },
            include: {
                user: true,
                site: true,
                subscription: true,
            },
        });
    }

    /**
     * List payments for user
     */
    async listUserPayments(userId: string, page = 1, limit = 20) {
        const [payments, total] = await Promise.all([
            prisma.payment.findMany({
                where: { userId },
                include: {
                    site: true,
                    subscription: true,
                },
                orderBy: { createdAt: 'desc' },
                skip: (page - 1) * limit,
                take: limit,
            }),
            prisma.payment.count({ where: { userId } }),
        ]);

        return {
            payments,
            pagination: {
                page,
                limit,
                totalCount: total,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    /**
     * List all payments (Super Admin)
     */
    async listAllPayments(filters?: {
        status?: PaymentStatus;
        page?: number;
        limit?: number;
    }) {
        const { status, page = 1, limit = 20 } = filters || {};

        const where: any = {};
        if (status) {
            where.status = status;
        }

        const [payments, total] = await Promise.all([
            prisma.payment.findMany({
                where,
                include: {
                    user: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                        },
                    },
                    site: {
                        select: {
                            id: true,
                            name: true,
                            slug: true,
                        },
                    },
                },
                orderBy: { createdAt: 'desc' },
                skip: (page - 1) * limit,
                take: limit,
            }),
            prisma.payment.count({ where }),
        ]);

        return {
            payments,
            pagination: {
                page,
                limit,
                totalCount: total,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    /**
     * Generate invoice number
     */
    private async generateInvoiceNumber(): Promise<string> {
        const year = new Date().getFullYear();
        const count = await prisma.payment.count({
            where: {
                invoiceNumber: {
                    startsWith: `INV-${year}`,
                },
            },
        });

        return `INV-${year}-${String(count + 1).padStart(6, '0')}`;
    }

    /**
     * Generate invoice URL (placeholder - implement PDF generation)
     */
    async generateInvoiceUrl(paymentId: string): Promise<string> {
        // TODO: Implement PDF invoice generation
        // For now, return a placeholder URL
        return `${process.env.API_URL}/api/v1/payments/${paymentId}/invoice`;
    }

    /**
     * Get payment statistics
     */
    async getPaymentStats(userId?: string) {
        const where: any = userId ? { userId } : {};

        const [totalRevenue, completedCount, pendingCount, failedCount] = await Promise.all([
            prisma.payment.aggregate({
                where: {
                    ...where,
                    status: PaymentStatus.COMPLETED,
                },
                _sum: {
                    amount: true,
                },
            }),
            prisma.payment.count({
                where: {
                    ...where,
                    status: PaymentStatus.COMPLETED,
                },
            }),
            prisma.payment.count({
                where: {
                    ...where,
                    status: PaymentStatus.PENDING,
                },
            }),
            prisma.payment.count({
                where: {
                    ...where,
                    status: PaymentStatus.FAILED,
                },
            }),
        ]);

        return {
            totalRevenue: totalRevenue._sum.amount || 0,
            completedCount,
            pendingCount,
            failedCount,
            totalCount: completedCount + pendingCount + failedCount,
        };
    }
}

// Singleton instance
export const paytrPaymentService = new PayTRPaymentService();
