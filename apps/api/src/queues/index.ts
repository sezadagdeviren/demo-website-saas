import { Queue, Worker } from 'bullmq';
import IORedis from 'ioredis';
import { env } from '@demo-saas/config';
import { logger } from '../utils/logger';
import { ProvisioningService } from '../services/provisioningService';
import { WebhookIdempotencyService } from '../services/webhookIdempotencyService';
import { UsageTrackingService } from '../services/usageTrackingService';
import { BackupService } from '../services/backupService';
import { AuditLoggingService } from '../services/auditLoggingService';

// Redis connection
const connection = new IORedis(env.REDIS_URL, {
  maxRetriesPerRequest: null,
});

// Queue names
export enum QueueName {
  TENANT_PROVISIONING = 'tenant-provisioning',
  TENANT_OFFBOARDING = 'tenant-offboarding',
  EMAIL = 'email',
  WEBHOOK = 'webhook',
  BACKUP = 'backup',
  USAGE_TRACKING = 'usage-tracking',
  AUDIT_LOGGING = 'audit-logging',
  SECRETS_ROTATION = 'secrets-rotation',
}

// Queue instances
export const queues: Record<string, Queue> = {};

// Worker instances
const workers: Record<string, Worker> = {};

// Queue schedulers (removed as QueueScheduler is deprecated)
// const schedulers: Record<string, QueueScheduler> = {};

/**
 * Initialize all queues, workers, and schedulers
 */
export async function initializeQueues() {
  logger.info('Initializing job queues...');
  
  // Create queues
  queues[QueueName.TENANT_PROVISIONING] = new Queue(QueueName.TENANT_PROVISIONING, {
    connection,
    defaultJobOptions: {
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 1000,
      },
      removeOnComplete: 100,
      removeOnFail: 200,
    },
  });
  
  queues[QueueName.TENANT_OFFBOARDING] = new Queue(QueueName.TENANT_OFFBOARDING, {
    connection,
    defaultJobOptions: {
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 1000,
      },
      removeOnComplete: 100,
      removeOnFail: 200,
    },
  });
  
  queues[QueueName.EMAIL] = new Queue(QueueName.EMAIL, {
    connection,
    defaultJobOptions: {
      attempts: 5,
      backoff: {
        type: 'exponential',
        delay: 1000,
      },
      removeOnComplete: 500,
      removeOnFail: 1000,
    },
  });
  
  queues[QueueName.WEBHOOK] = new Queue(QueueName.WEBHOOK, {
    connection,
    defaultJobOptions: {
      attempts: 10,
      backoff: {
        type: 'exponential',
        delay: 1000,
      },
      removeOnComplete: 100,
      removeOnFail: 500,
    },
  });
  
  queues[QueueName.BACKUP] = new Queue(QueueName.BACKUP, {
    connection,
    defaultJobOptions: {
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 5000,
      },
      removeOnComplete: 50,
      removeOnFail: 100,
    },
  });
  
  queues[QueueName.USAGE_TRACKING] = new Queue(QueueName.USAGE_TRACKING, {
    connection,
    defaultJobOptions: {
      attempts: 5,
      backoff: {
        type: 'exponential',
        delay: 1000,
      },
      removeOnComplete: 1000,
      removeOnFail: 500,
    },
  });
  
  queues[QueueName.AUDIT_LOGGING] = new Queue(QueueName.AUDIT_LOGGING, {
    connection,
    defaultJobOptions: {
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 1000,
      },
      removeOnComplete: 1000,
      removeOnFail: 200,
    },
  });
  
  queues[QueueName.SECRETS_ROTATION] = new Queue(QueueName.SECRETS_ROTATION, {
    connection,
    defaultJobOptions: {
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 10000,
      },
      removeOnComplete: 50,
      removeOnFail: 100,
    },
  });
  
  // Create schedulers (removed as QueueScheduler is deprecated)
  // for (const queueName of Object.values(QueueName)) {
  //   schedulers[queueName] = new QueueScheduler(queueName, { connection });
  // }
  
  // Create workers
  workers[QueueName.TENANT_PROVISIONING] = new Worker(
    QueueName.TENANT_PROVISIONING,
    async (job) => {
      logger.info(`Processing tenant provisioning job: ${job.id}`, { jobData: job.data });
      
      try {
        // Process tenant provisioning
        await processTenantProvisioning(job.data);
        logger.info(`Completed tenant provisioning job: ${job.id}`);
      } catch (error) {
        logger.error(`Error in tenant provisioning job: ${job.id}`, { error });
        throw error;
      }
    },
    { connection }
  );
  
  workers[QueueName.TENANT_OFFBOARDING] = new Worker(
    QueueName.TENANT_OFFBOARDING,
    async (job) => {
      logger.info(`Processing tenant offboarding job: ${job.id}`, { jobData: job.data });
      
      try {
        // Process tenant offboarding
        await processTenantOffboarding(job.data);
        logger.info(`Completed tenant offboarding job: ${job.id}`);
      } catch (error) {
        logger.error(`Error in tenant offboarding job: ${job.id}`, { error });
        throw error;
      }
    },
    { connection }
  );
  
  workers[QueueName.EMAIL] = new Worker(
    QueueName.EMAIL,
    async (job) => {
      logger.info(`Processing email job: ${job.id}`, { jobData: job.data });
      
      try {
        // Process email sending
        await processEmailSending(job.data);
        logger.info(`Completed email job: ${job.id}`);
      } catch (error) {
        logger.error(`Error in email job: ${job.id}`, { error });
        throw error;
      }
    },
    { connection }
  );
  
  workers[QueueName.WEBHOOK] = new Worker(
    QueueName.WEBHOOK,
    async (job) => {
      logger.info(`Processing webhook job: ${job.id}`, { jobData: job.data });
      
      try {
        // Process webhook delivery
        await processWebhookDelivery(job.data);
        logger.info(`Completed webhook job: ${job.id}`);
      } catch (error) {
        logger.error(`Error in webhook job: ${job.id}`, { error });
        throw error;
      }
    },
    { connection }
  );
  
  workers[QueueName.BACKUP] = new Worker(
    QueueName.BACKUP,
    async (job) => {
      logger.info(`Processing backup job: ${job.id}`, { jobData: job.data });
      
      try {
        // Process backup
        await processBackup(job.data);
        logger.info(`Completed backup job: ${job.id}`);
      } catch (error) {
        logger.error(`Error in backup job: ${job.id}`, { error });
        throw error;
      }
    },
    { connection }
  );
  
  workers[QueueName.USAGE_TRACKING] = new Worker(
    QueueName.USAGE_TRACKING,
    async (job) => {
      logger.info(`Processing usage tracking job: ${job.id}`, { jobData: job.data });
      
      try {
        // Process usage tracking
        await processUsageTracking(job.data);
        logger.info(`Completed usage tracking job: ${job.id}`);
      } catch (error) {
        logger.error(`Error in usage tracking job: ${job.id}`, { error });
        throw error;
      }
    },
    { connection }
  );
  
  workers[QueueName.AUDIT_LOGGING] = new Worker(
    QueueName.AUDIT_LOGGING,
    async (job) => {
      logger.info(`Processing audit logging job: ${job.id}`, { jobData: job.data });
      
      try {
        // Process audit logging
        await processAuditLogging(job.data);
        logger.info(`Completed audit logging job: ${job.id}`);
      } catch (error) {
        logger.error(`Error in audit logging job: ${job.id}`, { error });
        throw error;
      }
    },
    { connection }
  );
  
  workers[QueueName.SECRETS_ROTATION] = new Worker(
    QueueName.SECRETS_ROTATION,
    async (job) => {
      logger.info(`Processing secrets rotation job: ${job.id}`, { jobData: job.data });
      
      try {
        // Process secrets rotation
        await processSecretsRotation(job.data);
        logger.info(`Completed secrets rotation job: ${job.id}`);
      } catch (error) {
        logger.error(`Error in secrets rotation job: ${job.id}`, { error });
        throw error;
      }
    },
    { connection }
  );
  
  // Set up error handlers for all workers
  for (const [queueName, worker] of Object.entries(workers)) {
    worker.on('failed', (job, error) => {
      logger.error(`Job ${job?.id} in queue ${queueName} failed:`, { error });
    });
    
    worker.on('error', (error) => {
      logger.error(`Error in worker for queue ${queueName}:`, { error });
    });
  }
  
  logger.info('Job queues initialized successfully');
}

/**
 * Process tenant provisioning job
 */
async function processTenantProvisioning(data: any) {
  const { tenantId, organizationId, planId, email, templateType } = data;
  
  const provisioningService = new ProvisioningService();
  
  try {
    const result = await provisioningService.provisionTenant({
      tenantId,
      organizationId,
      planId,
      email,
      templateType: templateType || 'e-commerce',
    });
    
    logger.info(`Tenant provisioning completed for ${tenantId}`, { 
      organizationId, 
      deploymentUrl: result.deploymentUrl 
    });
  } catch (error) {
    logger.error(`Tenant provisioning failed for ${tenantId}:`, error);
    throw error;
  }
}

/**
 * Process tenant offboarding job
 */
async function processTenantOffboarding(data: any) {
  const { tenantId, organizationId, reason } = data;
  
  // TODO: Implement tenant offboarding logic
  // 1. Archive tenant data
  // 2. Clean up resources
  // 3. Send offboarding email
  
  // For now, just log the action
  logger.info(`Tenant offboarding for ${tenantId}`, { organizationId, reason });
}

/**
 * Process email sending job
 */
async function processEmailSending(data: any) {
  const { to, subject, template, templateData } = data;
  
  // TODO: Implement email sending logic
  // For now, just log the action
  logger.info(`Sending email to ${to}`, { subject, template });
}

/**
 * Process webhook delivery job
 */
async function processWebhookDelivery(data: any) {
  const { url, payload, idempotencyKey, webhookId, eventType } = data;
  
  const idempotencyService = new WebhookIdempotencyService();
  
  try {
    // Check if webhook has already been processed
    const isProcessed = await idempotencyService.isWebhookProcessed(idempotencyKey);
    
    if (isProcessed) {
      logger.info(`Webhook ${webhookId} already processed, skipping delivery`);
      return;
    }
    
    // Send HTTP request to webhook URL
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
    
    if (!response.ok) {
      throw new Error(`Webhook delivery failed: ${response.status} ${response.statusText}`);
    }
    
    // Mark webhook as processed
    await idempotencyService.markWebhookProcessed(idempotencyKey, {
      webhookId,
      eventType,
      deliveredAt: new Date().toISOString(),
      status: 'delivered',
    });
    
    logger.info(`Webhook delivered successfully to ${url}`, { webhookId, eventType });
    } catch (error) {
      logger.error(`Webhook delivery failed to ${url}:`, error);
      
      // Mark as failed for retry
      await idempotencyService.markWebhookProcessed(idempotencyKey, {
        webhookId,
        eventType,
        failedAt: new Date().toISOString(),
        status: 'failed',
        error: error instanceof Error ? error.message : String(error),
      });
      
      throw error;
    }
}

/**
 * Process backup job
 */
async function processBackup(data: any) {
  const { organizationId, backupType, environment } = data;
  
  const backupService = new BackupService();
  
  try {
    if (backupType === 'scheduled') {
      await backupService.createScheduledBackups();
    } else {
      await backupService.createTenantBackup(organizationId, environment);
    }
    
    logger.info(`Backup completed for organization ${organizationId}`);
  } catch (error) {
    logger.error(`Backup failed for organization ${organizationId}:`, error);
    throw error;
  }
}

/**
 * Process usage tracking job
 */
async function processUsageTracking(data: any) {
  const { organizationId, usageType, value, metadata } = data;
  
  const usageService = new UsageTrackingService();
  
  try {
    switch (usageType) {
      case 'api_call':
        await usageService.trackApiCall(organizationId, metadata.endpoint, metadata.responseTime);
        break;
      case 'storage':
        await usageService.trackStorageUsage(organizationId, value, metadata.operation);
        break;
      case 'bandwidth':
        await usageService.trackBandwidthUsage(organizationId, value);
        break;
      case 'transaction':
        await usageService.trackTransactionUsage(organizationId, metadata.transactionType);
        break;
      default:
        logger.warn(`Unknown usage type: ${usageType}`);
    }
    
    logger.debug(`Usage tracked for organization ${organizationId}: ${usageType}`);
  } catch (error) {
    logger.error(`Usage tracking failed for organization ${organizationId}:`, error);
    throw error;
  }
}

/**
 * Process audit logging job
 */
async function processAuditLogging(data: any) {
  const { organizationId, userId, action, resource, resourceId, metadata } = data;
  
  const auditService = new AuditLoggingService();
  
  try {
    await auditService.logEvent({
      organizationId,
      userId,
      action,
      resource,
      resourceId,
      metadata,
    });
    
    logger.debug(`Audit event logged for organization ${organizationId}: ${action}`);
  } catch (error) {
    logger.error(`Audit logging failed for organization ${organizationId}:`, error);
    throw error;
  }
}

/**
 * Process secrets rotation job
 */
async function processSecretsRotation(data: any) {
  const { organizationId, secretName, rotationType } = data;
  
  // Import here to avoid circular dependency
  const { SecretsManagementService } = await import('../services/secretsManagementService');
  const secretsService = new SecretsManagementService();
  
  try {
    if (secretName) {
      // Rotate specific secret
      await secretsService.rotateSecret(organizationId, secretName);
    } else {
      // Rotate all secrets for organization
      const secrets = await secretsService.listSecrets(organizationId);
      
      for (const secret of secrets) {
        if (secret.name.includes('api_key') || secret.name.includes('webhook_secret')) {
          await secretsService.rotateSecret(organizationId, secret.name);
        }
      }
    }
    
    logger.info(`Secrets rotation completed for organization ${organizationId}`);
  } catch (error) {
    logger.error(`Secrets rotation failed for organization ${organizationId}:`, error);
    throw error;
  }
}
