import { Queue, Worker } from 'bullmq';
import IORedis from 'ioredis';
import { env } from '@demo-saas/config';
import { logger } from '../utils/logger';
import { processTenantProvisioning, processTenantOffboarding } from './processors/provisioning';
import { processWebhookDelivery } from './processors/webhook';
import {
  processBackup,
  processUsageTracking,
  processAuditLogging,
  processSecretsRotation,
  processEmailSending
} from './processors/system';

const connection = new IORedis(env.REDIS_URL, { maxRetriesPerRequest: null });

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

export const queues: Record<string, Queue> = {};
const workers: Record<string, Worker> = {};

export async function initializeQueues() {
  logger.info('Initializing job queues...');

  const defaultOpts = { attempts: 3, backoff: { type: 'exponential', delay: 1000 }, removeOnComplete: 100, removeOnFail: 200 };

  Object.values(QueueName).forEach(name => {
    queues[name] = new Queue(name, { connection, defaultJobOptions: defaultOpts as any });
  });

  const jobHandlers: Record<string, (data: any) => Promise<void>> = {
    [QueueName.TENANT_PROVISIONING]: processTenantProvisioning,
    [QueueName.TENANT_OFFBOARDING]: processTenantOffboarding,
    [QueueName.EMAIL]: processEmailSending,
    [QueueName.WEBHOOK]: processWebhookDelivery,
    [QueueName.BACKUP]: processBackup,
    [QueueName.USAGE_TRACKING]: processUsageTracking,
    [QueueName.AUDIT_LOGGING]: processAuditLogging,
    [QueueName.SECRETS_ROTATION]: processSecretsRotation,
  };

  Object.entries(jobHandlers).forEach(([name, handler]) => {
    workers[name] = new Worker(name, async (job) => {
      logger.info(`Processing ${name} job: ${job.id}`);
      try {
        await handler(job.data);
        logger.info(`Completed ${name} job: ${job.id}`);
      } catch (error) {
        logger.error(`Error in ${name} job: ${job.id}`, { error });
        throw error;
      }
    }, { connection });
  });

  Object.entries(workers).forEach(([name, worker]) => {
    worker.on('failed', (job, err) => logger.error(`Job ${job?.id} in ${name} failed:`, err));
    worker.on('error', err => logger.error(`Worker error in ${name}:`, err));
  });

  logger.info('Job queues initialized successfully');
}
