import { logger } from '../../utils/logger';
import { WebhookIdempotencyService } from '../../services/webhookIdempotencyService';

export async function processWebhookDelivery(data: any) {
    const { url, payload, idempotencyKey, webhookId, eventType } = data;
    const idempotencyService = new WebhookIdempotencyService();

    try {
        if (await idempotencyService.isWebhookProcessed(idempotencyKey)) {
            logger.info(`Webhook ${webhookId} already processed, skipping delivery`);
            return;
        }

        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-Webhook-Id': webhookId,
                'X-Webhook-Event': eventType,
                'X-Idempotency-Key': idempotencyKey,
            },
            body: JSON.stringify(payload),
        });

        if (!response.ok) throw new Error(`Webhook delivery failed: ${response.status}`);

        await idempotencyService.markWebhookProcessed(idempotencyKey, {
            webhookId, eventType, deliveredAt: new Date().toISOString(), status: 'delivered',
        });
        logger.info(`Webhook delivered successfully to ${url}`, { webhookId, eventType });
    } catch (error) {
        logger.error(`Webhook delivery failed to ${url}:`, error);
        await idempotencyService.markWebhookProcessed(idempotencyKey, {
            webhookId, eventType, failedAt: new Date().toISOString(), status: 'failed',
            error: error instanceof Error ? error.message : String(error),
        });
        throw error;
    }
}
