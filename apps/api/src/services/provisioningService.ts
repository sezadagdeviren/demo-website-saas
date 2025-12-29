import { prisma } from '@demo-saas/database';
import { logger, tenantLogger } from '../utils/logger';
import { AppError } from '../middleware/errorHandler';
import path from 'path';
import fs from 'fs/promises';
import { getCloudflareClient } from './cloudflareClient';
import { cloudPanelClient } from './cloudPanelClient';
import { TenantSchemaService } from './tenantSchemaService';
import { DemoContentService } from './demoContentService';
import { DeploymentService } from './deploymentService';
import { dockerService } from './dockerService';

export class ProvisioningService {
  private tenantSchemaService = new TenantSchemaService();
  private demoContentService = new DemoContentService();
  private deploymentService = new DeploymentService();

  async provisionTenant(data: {
    tenantId: string;
    userId: string;
    planId: string;
    email: string;
    templateType?: string;
  }) {
    const { tenantId, userId, email, templateType = 'e-commerce' } = data;
    const log = tenantLogger(userId);
    log.info(`Starting tenant provisioning for ${tenantId}`);

    try {
      const schemaName = `tenant_user_${userId.replace(/-/g, '_')}`;
      await this.tenantSchemaService.createTenantSchema(userId, schemaName);

      const sitePath = await this.deploymentService.cloneTemplate(tenantId, templateType);
      await this.deploymentService.configureTemplate(sitePath, tenantId, userId);
      const deploymentUrl = await this.deploymentService.deployToVercel(sitePath, tenantId);

      await this.setupDNS(tenantId, deploymentUrl);
      await this.demoContentService.loadDemoData(userId, templateType);
      await this.updateSiteConfiguration(userId, deploymentUrl, templateType);
      await this.sendProvisioningCompleteEmail(email, tenantId, deploymentUrl);

      log.info(`Tenant provisioning completed successfully for ${tenantId}`);
      return { success: true, deploymentUrl, sitePath };
    } catch (error) {
      log.error(`Tenant provisioning failed for ${tenantId}:`, error as any);
      await this.cleanupFailedProvisioning(tenantId, userId);
      throw error;
    }
  }

  async handlePurchaseScenario(data: {
    scenario: 'DOMAIN_AND_HOSTING' | 'HOSTING_ONLY' | 'DOMAIN_ONLY' | 'SOFTWARE_ONLY';
    domain: string;
    siteId: string;
    userId: string;
    hostingPlanId?: string;
  }) {
    const { scenario, domain, siteId, userId, hostingPlanId } = data;
    const log = tenantLogger(userId);
    try {
      switch (scenario) {
        case 'DOMAIN_AND_HOSTING':
          await this.processDomainAndHosting(domain, siteId, userId, hostingPlanId);
          break;
        case 'HOSTING_ONLY':
          await this.processHostingOnly(domain, siteId, userId, hostingPlanId);
          break;
        case 'DOMAIN_ONLY':
          await this.processDomainOnly(domain, siteId);
          break;
        case 'SOFTWARE_ONLY':
          await this.processSoftwareOnly(domain, siteId);
          break;
        default:
          throw new AppError('Invalid purchase scenario', 400);
      }
      return { success: true, message: `Scenario ${scenario} handled successfully` };
    } catch (error: any) {
      log.error(`Failed to handle scenario ${scenario}:`, error);
      throw error;
    }
  }

  private async processDomainAndHosting(domain: string, siteId: string, userId: string, hostingPlanId?: string) {
    const log = tenantLogger(userId);
    log.info('--- Provisioning ProcessDomainAndHosting Started ---', { domain, siteId });
    const site = await prisma.site.findUnique({ where: { id: siteId }, include: { template: true } });
    if (!site) throw new AppError('Site not found', 404);

    const templateType = site.template?.type?.toLowerCase()?.replace('_', '-') || 'landing';
    const appPort = {
      'e-commerce': 3002,
      'blog': 3003,
      'landing': 3004,
      'portfolio': 3005
    }[templateType] || 3000;

    const siteImage = {
      'e-commerce': 'demo-saas/ecommerce:latest',
      'blog': 'demo-saas/blog:latest',
      'landing': 'demo-saas/landing:latest',
      'portfolio': 'demo-saas/portfolio:latest'
    }[templateType] || 'nginx:alpine';

    log.info(`[LOCAL_DEV] Provisioning domain ${domain} for site ${siteId} with template ${templateType}`);

    // 1. DB: Create Isolated Database
    const dbName = `db_site_${siteId.replace(/-/g, '_')}`;
    let databaseUrl: string | undefined;
    try {
      const { databaseService } = await import('./databaseService');
      await databaseService.createTenantDatabase(dbName);
      await databaseService.initializeSchema(dbName);
      databaseUrl = databaseService.getTenantDatabaseUrl(dbName, true); // Use internal URL for container
    } catch (err: any) {
      log.error(`Database provisioning failed: ${err.message}`);
    }

    // 2. Docker Orchestration (Labels for Traefik)
    try {
      const plan = await prisma.hostingPlan.findUnique({
        where: { id: hostingPlanId || (site as any).hostingPlanId || '' }
      });

      await dockerService.provisionContainer({
        siteId,
        domain,
        cpu: plan?.cpu || '0.5 Core',
        ram: plan?.ram || '512 MB',
        image: siteImage,
        appPort: appPort,
        databaseUrl: databaseUrl
      });
    } catch (err: any) {
      log.error(`Docker provisioning failed: ${err.message}`);
    }

    // 3. DNS & Tunnel Setup (Always route to Traefik on port 80)
    // Traefik will handle Host-based routing to the correct container.
    const targetService = 'http://127.0.0.1:80';

    try {
      const cf = getCloudflareClient();
      if (cf && process.env.CLOUDFLARE_API_TOKEN) {
        log.info(`Configuring DNS & Tunnel for ${domain} targeting Gateway (${targetService})...`);

        const mainDomain = process.env.MAIN_DOMAIN || 'digitalcrossmarketing.com';
        const tunnelId = process.env.CLOUDFLARE_TUNNEL_ID;

        if (tunnelId) {
          if (domain.endsWith(mainDomain) && domain !== mainDomain) {
            const subdomain = domain.replace(`.${mainDomain}`, '');
            await cf.setupSubdomainTunnel(subdomain, targetService);
          } else {
            await cf.setupTunnelCustomDomain(domain, targetService);
          }
        } else {
          // Fallback to old A record method
          const targetIp = process.env.PLATFORM_IP || '192.168.64.3';
          if (domain.endsWith(mainDomain) && domain !== mainDomain) {
            const subdomain = domain.replace(`.${mainDomain}`, '');
            await cf.ensureSubdomain(subdomain, targetIp);
          } else {
            let zone = await cf.getZone(domain) || await cf.createZone(domain);
            await cf.createDNSRecord(zone.id, { type: 'A', name: '@', content: targetIp, proxied: false });
          }
        }
      }
    } catch (err: any) {
      log.warn(`DNS/Tunnel setup failed:`, err.message);
    }

    // 4. Update Database State
    await prisma.domain.upsert({
      where: { domain: domain },
      update: { status: 'ACTIVE', siteId: siteId },
      create: { domain: domain, status: 'ACTIVE', siteId: siteId, isPrimary: true }
    });

    await prisma.site.update({
      where: { id: siteId },
      data: {
        status: 'ACTIVE',
        hostingPlanId,
        hostingProvider: 'PLATFORM'
      }
    });

    // Load initial demo data
    try {
      const { databaseService } = await import('./databaseService');
      const externalDbUrl = databaseService.getTenantDatabaseUrl(dbName, false);
      await this.demoContentService.loadDemoData(userId, templateType, externalDbUrl);
    } catch (err: any) {
      log.warn(`Failed to load demo data: ${err.message}`);
    }
  }

  private async processHostingOnly(domain: string, siteId: string, userId: string, hostingPlanId?: string) {
    const site = await prisma.site.findUnique({ where: { id: siteId }, include: { template: true } });
    if (!site) throw new AppError('Site not found', 404);

    const templateType = site.template.type.toLowerCase().replace('_', '-');
    const appPort = { 'e-commerce': 3002, 'blog': 3003, 'landing': 3004, 'portfolio': 3005 }[templateType] || 3000;

    try {
      await cloudPanelClient.createReverseProxySite({ domain, appPort });
      setTimeout(() => cloudPanelClient.installSSL(domain).catch(() => { }), 15000);
    } catch (err) { logger.error(`CloudPanel setup failed:`, err); }

    await prisma.domain.create({ data: { siteId, domain, status: 'PENDING', isPrimary: true, providerData: { external: true } as any } });
    await prisma.site.update({ where: { id: siteId }, data: { status: 'ACTIVE', hostingPlanId, hostingProvider: 'PLATFORM' } });
    await this.demoContentService.loadDemoData(userId, templateType);
  }

  private async processDomainOnly(domain: string, siteId: string) {
    await prisma.domain.create({ data: { siteId, domain, status: 'PENDING', isPrimary: true, providerData: { park: true } as any } });
  }

  private async processSoftwareOnly(domain: string, siteId: string) {
    await prisma.site.update({ where: { id: siteId }, data: { status: 'ACTIVE', hostingProvider: 'CUSTOM' } });
  }

  private async setupDNS(tenantId: string, deploymentUrl: string) {
    tenantLogger(tenantId).info(`DNS setup for ${deploymentUrl}`);
  }

  private async updateSiteConfiguration(userId: string, deploymentUrl: string, templateType: string) {
    const templateEnum = templateType.toUpperCase().replace('-', '') as any;
    const template = await prisma.template.findFirst({ where: { type: templateEnum } });
    if (!template) throw new AppError('Template not found', 404);

    const siteConfig = await prisma.siteConfiguration.create({ data: { config: { deploymentUrl, templateType } } });
    await prisma.site.create({ data: { userId, templateId: template.id, name: `Demo Site - ${templateType}`, slug: templateType, environment: 'DEMO', configuration: { connect: { id: siteConfig.id } } } });
  }

  private async sendProvisioningCompleteEmail(email: string, tenantId: string, deploymentUrl: string) {
    logger.info(`Provisioning complete email to ${email} for tenant ${tenantId}. URL: ${deploymentUrl}`);
  }

  private async cleanupFailedProvisioning(tenantId: string, userId: string) {
    try {
      await fs.rm(path.join(process.cwd(), 'temp', `tenant-${tenantId}`), { recursive: true, force: true });
      await this.tenantSchemaService.dropTenantSchema(userId, `tenant_user_${userId.replace(/-/g, '_')}`);
    } catch (error) { }
  }
}

export const provisioningService = new ProvisioningService();
