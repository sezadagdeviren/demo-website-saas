import IORedis from 'ioredis';
import { logger } from '../utils/logger';

export class MonitoringMetricsHelper {
    constructor(private redis: IORedis, private metricsPrefix: string) { }

    async getApiMetrics(userId: string, cutoffTime: number) {
        const pattern = `${this.metricsPrefix}${userId}:api:*`;
        const keys = await this.redis.keys(pattern);
        let totalRequests = 0, totalResponseTime = 0, errorCount = 0;

        for (const key of keys) {
            if (key.includes(':response_times')) {
                const responseTimes = await this.redis.lrange(key, 0, -1);
                const timestamps = await this.redis.lrange(key.replace(':response_times', ':timestamps'), 0, -1);
                const recentData = responseTimes.filter((_, i) => parseInt(timestamps[i]) > cutoffTime);
                totalRequests += recentData.length;
                totalResponseTime += recentData.reduce((sum, t) => sum + parseFloat(t), 0);
            }
            if (key.includes(':status_codes')) {
                const statusCodes = await this.redis.lrange(key, 0, -1);
                const timestamps = await this.redis.lrange(key.replace(':status_codes', ':timestamps'), 0, -1);
                errorCount += statusCodes.filter((_, i) => parseInt(timestamps[i]) > cutoffTime && parseInt(statusCodes[i]) >= 400).length;
            }
        }

        return {
            totalRequests,
            averageResponseTime: totalRequests > 0 ? Math.round(totalResponseTime / totalRequests) : 0,
            errorRate: totalRequests > 0 ? Math.round((errorCount / totalRequests) * 10000) / 100 : 0,
            slaCompliance: 100 // Simplified
        };
    }

    async getResourceMetrics(userId: string, cutoffTime: number) {
        const resources = ['cpu', 'memory', 'disk'];
        const metrics: any = {};
        for (const res of resources) {
            const key = `${this.metricsPrefix}${userId}:resources:${res}`;
            const usage = await this.redis.lrange(`${key}:usage`, 0, -1);
            const timestamps = await this.redis.lrange(`${key}:timestamps`, 0, -1);
            const recent = usage.filter((_, i) => parseInt(timestamps[i]) > cutoffTime).map(val => parseFloat(val));
            metrics[res] = recent.length > 0 ? { average: Math.round(recent.reduce((a, b) => a + b) / recent.length), peak: Math.round(Math.max(...recent)) } : { average: 0, peak: 0 };
        }
        return metrics;
    }

    async getErrorMetrics(userId: string, cutoffTime: number) {
        const pattern = `${this.metricsPrefix}${userId}:errors:*`;
        const keys = await this.redis.keys(pattern);
        let totalErrors = 0;
        const errorTypes: Record<string, number> = {}, recentErrors: any[] = [];

        for (const key of keys) {
            if (key.includes(':messages')) {
                const type = key.split(':').pop()?.replace(':messages', '') || 'unknown';
                const msgs = await this.redis.lrange(key, 0, -1);
                const ts = await this.redis.lrange(key.replace(':messages', ':timestamps'), 0, -1);
                const recent = msgs.filter((_, i) => parseInt(ts[i]) > cutoffTime);
                totalErrors += recent.length;
                errorTypes[type] = (errorTypes[type] || 0) + recent.length;
                recent.forEach((m, i) => recentErrors.push({ type, message: m, timestamp: new Date(parseInt(ts[i])).toISOString() }));
            }
        }
        return { totalErrors, errorTypes, recentErrors: recentErrors.sort((a, b) => b.timestamp.localeCompare(a.timestamp)).slice(0, 10) };
    }
}
