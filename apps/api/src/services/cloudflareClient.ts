import axios, { AxiosInstance } from 'axios';

/**
 * Cloudflare API Client
 * Docs: https://developers.cloudflare.com/api/
 */

export interface CloudflareConfig {
    apiToken: string;
    accountId: string;
    email?: string;
}

export interface DNSRecord {
    type: 'A' | 'AAAA' | 'CNAME' | 'TXT' | 'MX';
    name: string;
    content: string;
    ttl?: number;
    proxied?: boolean;
    priority?: number;
}

export interface CloudflareDNSRecord extends DNSRecord {
    id: string;
    zone_id: string;
    zone_name: string;
    created_on: string;
    modified_on: string;
}

export interface CloudflareZone {
    id: string;
    name: string;
    status: 'active' | 'pending' | 'initializing' | 'moved' | 'deleted';
    paused: boolean;
    name_servers: string[];
}

export class CloudflareClient {
    private client: AxiosInstance;
    private config: CloudflareConfig;

    constructor(config: CloudflareConfig) {
        this.config = config;
        this.client = axios.create({
            baseURL: 'https://api.cloudflare.com/client/v4',
            headers: {
                'Authorization': `Bearer ${config.apiToken}`,
                'Content-Type': 'application/json',
            },
        });
    }

    /**
     * Get zone by domain name
     */
    async getZone(domain: string): Promise<CloudflareZone | null> {
        try {
            const response = await this.client.get('/zones', {
                params: {
                    name: domain,
                    account: {
                        id: this.config.accountId,
                    },
                },
            });

            if (response.data.success && response.data.result.length > 0) {
                return response.data.result[0];
            }

            return null;
        } catch (error: any) {
            console.error('Cloudflare getZone error:', error.response?.data || error.message);
            throw new Error(`Failed to get zone: ${error.response?.data?.errors?.[0]?.message || error.message}`);
        }
    }

    /**
     * Create a new zone (domain)
     */
    async createZone(domain: string): Promise<CloudflareZone> {
        try {
            const response = await this.client.post('/zones', {
                name: domain,
                account: {
                    id: this.config.accountId,
                },
                jump_start: true, // Auto-scan for DNS records
            });

            if (response.data.success) {
                return response.data.result;
            }

            throw new Error('Failed to create zone');
        } catch (error: any) {
            console.error('Cloudflare createZone error:', error.response?.data || error.message);
            throw new Error(`Failed to create zone: ${error.response?.data?.errors?.[0]?.message || error.message}`);
        }
    }

    /**
     * List DNS records for a zone
     */
    async listDNSRecords(zoneId: string): Promise<CloudflareDNSRecord[]> {
        try {
            const response = await this.client.get(`/zones/${zoneId}/dns_records`);

            if (response.data.success) {
                return response.data.result;
            }

            return [];
        } catch (error: any) {
            console.error('Cloudflare listDNSRecords error:', error.response?.data || error.message);
            throw new Error(`Failed to list DNS records: ${error.response?.data?.errors?.[0]?.message || error.message}`);
        }
    }

    /**
     * Create DNS record
     */
    async createDNSRecord(zoneId: string, record: DNSRecord): Promise<CloudflareDNSRecord> {
        try {
            const response = await this.client.post(`/zones/${zoneId}/dns_records`, {
                type: record.type,
                name: record.name,
                content: record.content,
                ttl: record.ttl || 3600,
                proxied: record.proxied ?? false,
                priority: record.priority,
            });

            if (response.data.success) {
                return response.data.result;
            }

            throw new Error('Failed to create DNS record');
        } catch (error: any) {
            console.error('Cloudflare createDNSRecord error:', error.response?.data || error.message);
            throw new Error(`Failed to create DNS record: ${error.response?.data?.errors?.[0]?.message || error.message}`);
        }
    }

    /**
     * Update DNS record
     */
    async updateDNSRecord(zoneId: string, recordId: string, record: Partial<DNSRecord>): Promise<CloudflareDNSRecord> {
        try {
            const response = await this.client.patch(`/zones/${zoneId}/dns_records/${recordId}`, record);

            if (response.data.success) {
                return response.data.result;
            }

            throw new Error('Failed to update DNS record');
        } catch (error: any) {
            console.error('Cloudflare updateDNSRecord error:', error.response?.data || error.message);
            throw new Error(`Failed to update DNS record: ${error.response?.data?.errors?.[0]?.message || error.message}`);
        }
    }

    /**
     * Delete DNS record
     */
    async deleteDNSRecord(zoneId: string, recordId: string): Promise<boolean> {
        try {
            const response = await this.client.delete(`/zones/${zoneId}/dns_records/${recordId}`);
            return response.data.success;
        } catch (error: any) {
            console.error('Cloudflare deleteDNSRecord error:', error.response?.data || error.message);
            throw new Error(`Failed to delete DNS record: ${error.response?.data?.errors?.[0]?.message || error.message}`);
        }
    }

    /**
     * Verify DNS records for domain
     * Checks if expected records exist and match
     */
    async verifyDNS(domain: string, expectedRecords: DNSRecord[]): Promise<boolean> {
        try {
            const zone = await this.getZone(domain);
            if (!zone) {
                return false;
            }

            const existingRecords = await this.listDNSRecords(zone.id);

            // Check if all expected records exist
            for (const expected of expectedRecords) {
                const found = existingRecords.find(
                    (existing) =>
                        existing.type === expected.type &&
                        existing.name === expected.name &&
                        existing.content === expected.content
                );

                if (!found) {
                    console.log(`DNS record not found or mismatch:`, expected);
                    return false;
                }
            }

            return true;
        } catch (error) {
            console.error('DNS verification error:', error);
            return false;
        }
    }

    /**
     * Get SSL certificate status
     */
    async getSSLStatus(zoneId: string): Promise<any> {
        try {
            const response = await this.client.get(`/zones/${zoneId}/ssl/certificate_packs`);

            if (response.data.success) {
                return response.data.result;
            }

            return null;
        } catch (error: any) {
            console.error('Cloudflare getSSLStatus error:', error.response?.data || error.message);
            throw new Error(`Failed to get SSL status: ${error.response?.data?.errors?.[0]?.message || error.message}`);
        }
    }

    /**
     * Enable Universal SSL
     */
    async enableSSL(zoneId: string): Promise<boolean> {
        try {
            const response = await this.client.patch(`/zones/${zoneId}/settings/ssl`, {
                value: 'flexible', // Options: off, flexible, full, strict
            });

            return response.data.success;
        } catch (error: any) {
            console.error('Cloudflare enableSSL error:', error.response?.data || error.message);
            throw new Error(`Failed to enable SSL: ${error.response?.data?.errors?.[0]?.message || error.message}`);
        }
    }
}

// Singleton instance
let cloudflareClient: CloudflareClient | null = null;

export function getCloudflareClient(): CloudflareClient {
    if (!cloudflareClient) {
        const apiToken = process.env.CLOUDFLARE_API_TOKEN;
        const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;

        if (!apiToken || !accountId) {
            throw new Error('Cloudflare credentials not configured. Set CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID in environment variables.');
        }

        cloudflareClient = new CloudflareClient({
            apiToken,
            accountId,
        });
    }

    return cloudflareClient;
}
