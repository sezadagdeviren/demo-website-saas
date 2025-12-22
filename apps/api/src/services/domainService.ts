import { DomainStatus, prisma } from '@demo-saas/database';
import { getCloudflareClient, DNSRecord } from './cloudflareClient';
import { checkDomainAvailability } from '../utils/whois-util';

export interface AddDomainInput {
    siteId: string;
    domain: string;
    isPrimary?: boolean;
}

export interface VerifyDomainResult {
    verified: boolean;
    message: string;
    dnsRecords?: DNSRecord[];
}

/**
 * Domain Management Service
 * Handles custom domains, DNS verification, and SSL setup
 */
export class DomainService {
    private cloudflare = getCloudflareClient();

    /**
     * Check if a domain is available
     */
    async checkAvailability(domain: string) {
        if (!this.isValidDomain(domain)) {
            throw new Error('Invalid domain format');
        }
        return await checkDomainAvailability(domain);
    }

    /**
     * Add a custom domain to a site
     */
    async addDomain(input: AddDomainInput) {
        const { siteId, domain, isPrimary = false } = input;

        // Validate domain format
        if (!this.isValidDomain(domain)) {
            throw new Error('Invalid domain format');
        }

        // Check if domain already exists
        const existing = await prisma.domain.findUnique({
            where: { domain },
        });

        if (existing) {
            throw new Error('Domain already exists');
        }

        // Check if site exists
        const site = await prisma.site.findUnique({
            where: { id: siteId },
        });

        if (!site) {
            throw new Error('Site not found');
        }

        // If isPrimary, unset other primary domains for this site
        if (isPrimary) {
            await prisma.domain.updateMany({
                where: { siteId, isPrimary: true },
                data: { isPrimary: false },
            });
        }

        // Generate DNS records for verification
        const verificationToken = this.generateVerificationToken();
        const requiredDNSRecords = this.getRequiredDNSRecords(domain, site.slug, verificationToken);

        // Create domain record
        const newDomain = await prisma.domain.create({
            data: {
                siteId,
                domain,
                isPrimary,
                status: DomainStatus.PENDING,
                dnsRecords: requiredDNSRecords as any,
                sslEnabled: false,
                dnsVerified: false,
            },
            include: {
                site: true,
            },
        });

        return {
            domain: newDomain,
            dnsRecords: requiredDNSRecords,
            instructions: this.getDNSInstructions(domain, requiredDNSRecords),
        };
    }

    /**
     * Verify domain DNS configuration
     */
    async verifyDomain(domainId: string): Promise<VerifyDomainResult> {
        const domain = await prisma.domain.findUnique({
            where: { id: domainId },
            include: { site: true },
        });

        if (!domain) {
            throw new Error('Domain not found');
        }

        if (domain.status === DomainStatus.ACTIVE && domain.dnsVerified) {
            return {
                verified: true,
                message: 'Domain already verified',
            };
        }

        const expectedRecords = (domain.dnsRecords as any) as DNSRecord[];

        try {
            // Check DNS records using Cloudflare
            const verified = await this.cloudflare.verifyDNS(domain.domain, expectedRecords);

            if (verified) {
                // Update domain status
                await prisma.domain.update({
                    where: { id: domainId },
                    data: {
                        dnsVerified: true,
                        status: DomainStatus.ACTIVE,
                        verifiedAt: new Date(),
                    },
                });

                return {
                    verified: true,
                    message: 'Domain verified successfully!',
                    dnsRecords: expectedRecords,
                };
            } else {
                return {
                    verified: false,
                    message: 'DNS records not found or incorrect. Please check your DNS configuration.',
                    dnsRecords: expectedRecords,
                };
            }
        } catch (error: any) {
            console.error('Domain verification error:', error);

            await prisma.domain.update({
                where: { id: domainId },
                data: {
                    status: DomainStatus.FAILED,
                },
            });

            return {
                verified: false,
                message: `Verification failed: ${error.message}`,
                dnsRecords: expectedRecords,
            };
        }
    }

    /**
     * Setup SSL for domain
     */
    async setupSSL(domainId: string) {
        const domain = await prisma.domain.findUnique({
            where: { id: domainId },
        });

        if (!domain) {
            throw new Error('Domain not found');
        }

        if (!domain.dnsVerified) {
            throw new Error('Domain must be verified before enabling SSL');
        }

        if (domain.sslEnabled) {
            return {
                success: true,
                message: 'SSL already enabled',
            };
        }

        try {
            // Get or create Cloudflare zone
            let zone = await this.cloudflare.getZone(domain.domain);

            if (!zone) {
                // Create zone if it doesn't exist
                zone = await this.cloudflare.createZone(domain.domain);
            }

            // Enable SSL
            await this.cloudflare.enableSSL(zone.id);

            // Get SSL certificate info
            const sslStatus = await this.cloudflare.getSSLStatus(zone.id);

            // Update domain record
            await prisma.domain.update({
                where: { id: domainId },
                data: {
                    sslEnabled: true,
                    providerId: zone.id,
                    providerData: {
                        zone,
                        sslStatus,
                    } as any,
                },
            });

            return {
                success: true,
                message: 'SSL enabled successfully',
                sslStatus,
            };
        } catch (error: any) {
            console.error('SSL setup error:', error);
            throw new Error(`Failed to setup SSL: ${error.message}`);
        }
    }

    /**
     * Remove domain
     */
    async removeDomain(domainId: string) {
        const domain = await prisma.domain.findUnique({
            where: { id: domainId },
        });

        if (!domain) {
            throw new Error('Domain not found');
        }

        // If domain has Cloudflare zone, optionally clean up
        if (domain.providerId) {
            try {
                // Note: Deleting zones is usually not recommended
                // await this.cloudflare.deleteZone(domain.providerId);
            } catch (error) {
                console.error('Failed to cleanup Cloudflare zone:', error);
            }
        }

        // Delete domain
        await prisma.domain.delete({
            where: { id: domainId },
        });

        return {
            success: true,
            message: 'Domain removed successfully',
        };
    }

    /**
     * List domains for a site
     */
    async listSiteDomains(siteId: string) {
        return prisma.domain.findMany({
            where: { siteId },
            orderBy: [{ isPrimary: 'desc' }, { createdAt: 'desc' }],
        });
    }

    /**
     * Get domain by ID
     */
    async getDomain(domainId: string) {
        return prisma.domain.findUnique({
            where: { id: domainId },
            include: {
                site: true,
            },
        });
    }

    // ==================== PRIVATE HELPERS ====================

    /**
     * Validate domain format
     */
    private isValidDomain(domain: string): boolean {
        const domainRegex = /^([a-z0-9]+(-[a-z0-9]+)*\.)+[a-z]{2,}$/i;
        return domainRegex.test(domain);
    }

    /**
     * Generate verification token
     */
    private generateVerificationToken(): string {
        return `demosaas-verify-${Math.random().toString(36).substring(2, 15)}`;
    }

    /**
     * Get required DNS records for domain
     */
    private getRequiredDNSRecords(domain: string, siteSlug: string, verificationToken: string): DNSRecord[] {
        const platformIP = process.env.PLATFORM_IP || '127.0.0.1';

        return [
            // A record pointing to platform
            {
                type: 'A',
                name: domain,
                content: platformIP,
                ttl: 3600,
            },
            // www subdomain
            {
                type: 'CNAME',
                name: `www.${domain}`,
                content: `${siteSlug}.demosaas.com`,
                ttl: 3600,
            },
            // TXT record for verification
            {
                type: 'TXT',
                name: `_demosaas-verify.${domain}`,
                content: verificationToken,
                ttl: 3600,
            },
        ];
    }

    /**
     * Get DNS configuration instructions
     */
    private getDNSInstructions(domain: string, records: DNSRecord[]): string {
        let instructions = `DNS Configuration Instructions for ${domain}\n\n`;
        instructions += `Please add the following DNS records to your domain registrar:\n\n`;

        records.forEach((record, index) => {
            instructions += `${index + 1}. ${record.type} Record\n`;
            instructions += `   Name: ${record.name}\n`;
            instructions += `   Value: ${record.content}\n`;
            instructions += `   TTL: ${record.ttl || 3600}\n\n`;
        });

        instructions += `After adding these records, click "Verify Domain" to complete the setup.`;
        instructions += `\n\nNote: DNS propagation may take up to 48 hours, but usually completes within a few minutes.`;

        return instructions;
    }
}

// Singleton instance
export const domainService = new DomainService();
