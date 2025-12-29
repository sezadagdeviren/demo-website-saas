import { prisma } from '@demo-saas/database';
import { logger, tenantLogger } from '../utils/logger';
import { AppError } from '../middleware/errorHandler';
import { env } from '@demo-saas/config';
import IORedis from 'ioredis';
import { MonitoringMetricsHelper } from './monitoringMetricsHelper';

export class MonitoringService {
  private redis: IORedis;
  private readonly METRICS_PREFIX = 'metrics:';
  private readonly ALERTS_PREFIX = 'alerts:';
  private readonly METRICS_TTL = 24 * 60 * 60;
  private metricsHelper: MonitoringMetricsHelper;

  constructor() {
    this.redis = new IORedis(env.REDIS_URL, { maxRetriesPerRequest: null });
    this.metricsHelper = new MonitoringMetricsHelper(this.redis, this.METRICS_PREFIX);
  }

  async trackApiResponseTime(userId: string, endpoint: string, method: string, responseTime: number, statusCode: number) {
    const key = `${this.METRICS_PREFIX}${userId}:api:${endpoint}:${method}`;
    const ts = Date.now();
    await this.redis.lpush(`${key}:response_times`, responseTime);
    await this.redis.lpush(`${key}:status_codes`, statusCode);
    await this.redis.lpush(`${key}:timestamps`, ts);
    await this.redis.ltrim(`${key}:response_times`, 0, 999);
    await this.redis.ltrim(`${key}:status_codes`, 0, 999);
    await this.redis.ltrim(`${key}:timestamps`, 0, 999);
    await this.redis.expire(`${key}:response_times`, this.METRICS_TTL);
    await this.redis.expire(`${key}:status_codes`, this.METRICS_TTL);
    await this.redis.expire(`${key}:timestamps`, this.METRICS_TTL);
    await this.checkSLACompliance(userId, endpoint, responseTime, statusCode);
  }

  async trackResourceUsage(userId: string, resourceType: string, usage: number) {
    const key = `${this.METRICS_PREFIX}${userId}:resources:${resourceType}`;
    const ts = Date.now();
    await this.redis.lpush(`${key}:usage`, usage);
    await this.redis.lpush(`${key}:timestamps`, ts);
    await this.redis.ltrim(`${key}:usage`, 0, 999);
    await this.redis.ltrim(`${key}:timestamps`, 0, 999);
    await this.redis.expire(`${key}:usage`, this.METRICS_TTL);
    await this.redis.expire(`${key}:timestamps`, this.METRICS_TTL);
    await this.checkResourceThresholds(userId, resourceType, usage);
  }

  async trackErrorRate(userId: string, errorType: string, errorMessage: string, stackTrace?: string) {
    const key = `${this.METRICS_PREFIX}${userId}:errors:${errorType}`;
    const ts = Date.now();
    await this.redis.lpush(`${key}:messages`, errorMessage);
    await this.redis.lpush(`${key}:timestamps`, ts);
    if (stackTrace) {
      await this.redis.lpush(`${key}:stack_traces`, stackTrace);
      await this.redis.ltrim(`${key}:stack_traces`, 0, 99);
    }
    await this.redis.ltrim(`${key}:messages`, 0, 999);
    await this.redis.ltrim(`${key}:timestamps`, 0, 999);
    await this.redis.expire(`${key}:messages`, this.METRICS_TTL);
    await this.redis.expire(`${key}:timestamps`, this.METRICS_TTL);
    await this.redis.expire(`${key}:stack_traces`, this.METRICS_TTL);
    await this.checkErrorThresholds(userId, errorType);
  }

  private async checkSLACompliance(userId: string, endpoint: string, responseTime: number, statusCode: number) {
    const sub = await prisma.subscription.findFirst({ where: { userId }, orderBy: { createdAt: 'desc' }, include: { plan: true } });
    if (!sub) return;
    const tier = sub.plan.name.toLowerCase();
    const thresholds = this.getSLAThresholds(tier);
    if (responseTime > thresholds.responseTime) {
      await this.createAlert(userId, { type: 'SLA_VIOLATION', severity: 'WARNING', title: 'Response Time SLA violation', message: `${endpoint} exceeded ${thresholds.responseTime}ms` });
    }
    if (statusCode >= 400) {
      await this.createAlert(userId, { type: 'ERROR_RATE_HIGH', severity: 'ERROR', title: 'High Error Rate', message: `${endpoint} failed with ${statusCode}` });
    }
  }

  private async checkResourceThresholds(userId: string, type: string, usage: number) {
    const thresholds: Record<string, number> = { cpu: 80, memory: 85, disk: 90, network: 75 };
    const thres = thresholds[type] || 90;
    if (usage > thres) {
      await this.createAlert(userId, { type: 'RESOURCE_THRESHOLD_EXCEEDED', severity: 'WARNING', title: `${type.toUpperCase()} high`, message: `${type} at ${usage}%` });
    }
  }

  private async checkErrorThresholds(userId: string, type: string) {
    const key = `${this.METRICS_PREFIX}${userId}:errors:${type}`;
    const recentTs = await this.redis.lrange(`${key}:timestamps`, 0, -1);
    const count = recentTs.filter(t => parseInt(t) > Date.now() - 3600000).length;
    if (count > 10) {
      await this.createAlert(userId, { type: 'ERROR_RATE_HIGH', severity: 'ERROR', title: 'High Error Rate', message: `${type} errors: ${count}/hr` });
    }
  }

  async createAlert(userId: string, alert: any) {
    const id = `alert_${userId}_${Date.now()}`;
    const data = { ...alert, id, userId, createdAt: new Date().toISOString(), status: 'ACTIVE' };
    await this.redis.setex(`${this.ALERTS_PREFIX}${userId}:${id}`, this.METRICS_TTL, JSON.stringify(data));
    await prisma.auditLog.create({ data: { userId, action: 'ALERT_CREATED', resource: 'Alert', resourceId: id, metadata: data } });
    if (alert.severity === 'CRITICAL' || alert.severity === 'ERROR') await this.sendAlertNotification(userId, data);
  }

  private getSLAThresholds(tier: string) {
    const t = { free: { responseTime: 1000 }, pro: { responseTime: 500 }, business: { responseTime: 300 } };
    return (t as any)[tier] || t.free;
  }

  private async sendAlertNotification(userId: string, alert: any) {
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { email: true } });
    if (user) logger.warn(`Alert for ${user.email}: ${alert.title}`);
  }

  async getMonitoringMetrics(userId: string, range: '1h' | '24h' | '7d' = '24h') {
    const ms = { '1h': 3600000, '24h': 86400000, '7d': 604800000 }[range] || 86400000;
    const cutoff = Date.now() - ms;
    return {
      apiMetrics: await this.metricsHelper.getApiMetrics(userId, cutoff),
      resourceMetrics: await this.metricsHelper.getResourceMetrics(userId, cutoff),
      errorMetrics: await this.metricsHelper.getErrorMetrics(userId, cutoff),
      alerts: await this.getActiveAlerts(userId)
    };
  }

  private async getActiveAlerts(userId: string) {
    const keys = await this.redis.keys(`${this.ALERTS_PREFIX}${userId}:*`);
    const alerts = [];
    for (const k of keys) {
      const d = await this.redis.get(k);
      if (d) alerts.push(JSON.parse(d));
    }
    return alerts.sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 20);
  }

  async close() { await this.redis.quit(); }
}
