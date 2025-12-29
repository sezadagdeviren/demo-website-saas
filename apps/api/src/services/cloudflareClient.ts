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
                    'account.id': this.config.accountId,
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
     * Get Tunnel configuration (Ingress rules)
     */
    async getTunnelConfig(tunnelId: string): Promise<any> {
        try {
            const response = await this.client.get(`/accounts/${this.config.accountId}/cfd_tunnel/${tunnelId}/configurations`);
            return response.data.result;
        } catch (error: any) {
            console.error('Cloudflare getTunnelConfig error:', error.response?.data || error.message);
            throw new Error(`Failed to get tunnel config: ${error.response?.data?.errors?.[0]?.message || error.message}`);
        }
    }

    /**
     * Update Tunnel configuration
     */
    async updateTunnelConfig(tunnelId: string, config: any): Promise<any> {
        try {
            const response = await this.client.put(`/accounts/${this.config.accountId}/cfd_tunnel/${tunnelId}/configurations`, config);
            return response.data.result;
        } catch (error: any) {
            console.error('Cloudflare updateTunnelConfig error:', error.response?.data || error.message);
            throw new Error(`Failed to update tunnel config: ${error.response?.data?.errors?.[0]?.message || error.message}`);
        }
    }

    /**
     * Add an ingress rule to a tunnel
     */
    async addTunnelIngressRule(tunnelId: string, hostname: string, service: string): Promise<void> {
        const config = await this.getTunnelConfig(tunnelId);
        const ingress = config.config?.ingress || [];

        // Check if rule already exists
        const existing = ingress.find((r: any) => r.hostname === hostname);
        if (existing) {
            if (existing.service === service) return;
            existing.service = service;
        } else {
            // Add new rule BEFORE the last catch-all rule (which usually has no hostname)
            const catchAllIndex = ingress.findIndex((r: any) => !r.hostname);
            if (catchAllIndex !== -1) {
                ingress.splice(catchAllIndex, 0, { hostname, service });
            } else {
                ingress.push({ hostname, service });
                // Ensure a catch-all is at the end if missing (Cloudflare requires it)
                ingress.push({ service: 'http_status:404' });
            }
        }

        await this.updateTunnelConfig(tunnelId, { config: { ...config.config, ingress } });
    }

    /**
     * Automatically setup a new custom domain for the platform tunnel
     */
    async setupTunnelCustomDomain(domain: string, targetService: string = 'http://localhost:80'): Promise<void> {
        const tunnelId = process.env.CLOUDFLARE_TUNNEL_ID;
        if (!tunnelId) throw new Error('CLOUDFLARE_TUNNEL_ID not configured');

        // 1. Create Zone if it doesn't exist
        let zone = await this.getZone(domain);
        if (!zone) {
            console.log(`Creating zone for ${domain}...`);
            zone = await this.createZone(domain);
        }

        // 2. Create CNAME record pointing to tunnel
        console.log(`Creating CNAME for ${domain} pointing to ${tunnelId}.cfargotunnel.com...`);
        await this.createDNSRecord(zone.id, {
            type: 'CNAME',
            name: '@',
            content: `${tunnelId}.cfargotunnel.com`,
            proxied: true
        });

        // 3. Add Ingress rule to Tunnel
        console.log(`Adding ingress rule for ${domain} -> ${targetService}...`);
        await this.addTunnelIngressRule(tunnelId, domain, targetService);
    }
    /**
     * Set up a subdomain with proper DNS and Tunnel Ingress
     */
    async setupSubdomainTunnel(subdomain: string, targetService: string): Promise<void> {
        const tunnelId = process.env.CLOUDFLARE_TUNNEL_ID;
        const mainDomain = process.env.MAIN_DOMAIN || 'digitalcrossmarketing.com';
        const fullHostname = `${subdomain}.${mainDomain}`;

        if (!tunnelId) throw new Error('CLOUDFLARE_TUNNEL_ID not configured');

        console.log(`[Cloudflare] Auto-configuring ${fullHostname} -> ${targetService}`);

        const zone = await this.getZone(mainDomain);
        if (!zone) throw new Error(`Zone for platform domain ${mainDomain} not found`);

        // 1. Ensure CNAME exists pointing to the tunnel
        await this.createDNSRecord(zone.id, {
            type: 'CNAME',
            name: subdomain,
            content: `${tunnelId}.cfargotunnel.com`,
            proxied: true
        }).catch(err => {
            if (!err.message.includes('already exists')) throw err;
            console.log(`[Cloudflare] DNS Record already exists for ${subdomain}`);
        });

        // 2. Add Tunnel Ingress Rule
        await this.addTunnelIngressRule(tunnelId, fullHostname, targetService);
    }

    /**
     * Ensure a subdomain exists for the main platform domain
     */
    async ensureSubdomain(subdomain: string, targetIp: string): Promise<CloudflareDNSRecord> {
        const mainDomain = process.env.MAIN_DOMAIN || 'digitalcrossmarketing.com';
        const zone = await this.getZone(mainDomain);

        if (!zone) {
            throw new Error(`Zone for platform domain ${mainDomain} not found`);
        }

        const existingRecords = await this.listDNSRecords(zone.id);
        const existing = existingRecords.find(r => r.name === `${subdomain}.${mainDomain}` && r.type === 'A');

        if (existing) {
            if (existing.content !== targetIp) {
                return await this.updateDNSRecord(zone.id, existing.id, { content: targetIp });
            }
            return existing;
        }

        return await this.createDNSRecord(zone.id, {
            type: 'A',
            name: subdomain,
            content: targetIp,
            proxied: false,
            ttl: 3600
        });
    }
}

// Singleton instance
let cloudflareClient: CloudflareClient | null = null;

export function getCloudflareClient(): CloudflareClient {
    if (!cloudflareClient) {
        const apiToken = process.env.CLOUDFLARE_API_TOKEN;
        const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;

        if (!apiToken || !accountId) {
            console.warn('⚠️ Cloudflare credentials not configured. Cloudflare integration will not work.');
            return null as any;
        }

        cloudflareClient = new CloudflareClient({
            apiToken,
            accountId,
        });
    }

    return cloudflareClient;
}
