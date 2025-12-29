import { prisma } from '@demo-saas/database';
import { dockerService } from './dockerService';

export class ProvisioningService {
    /**
     * Bir satın alma işleminden sonra siteyi hazırlar
     */
    async provisionSite(params: {
        userId: string;
        templateId: string;
        siteName: string;
        customDomain?: string;
    }) {
        console.log(`🏗️ Starting provisioning for ${params.siteName}...`);

        try {
            // 1. Veritabanında Site Kaydı Oluştur
            const slug = params.siteName.toLowerCase().replace(/\s+/g, '-');
            const site = await prisma.site.create({
                data: {
                    userId: params.userId,
                    templateId: params.templateId,
                    name: params.siteName,
                    slug: slug,
                    status: 'ACTIVE',
                    deploymentStatus: 'BUILDING',
                    environment: 'PRODUCTION',
                    hostingProvider: 'PLATFORM'
                }
            });

            // 2. Tenant Ayarlarını Güncelle veya Oluştur
            await prisma.tenantSettings.upsert({
                where: { userId: params.userId },
                create: {
                    userId: params.userId,
                    status: 'ACTIVE',
                },
                update: {
                    status: 'ACTIVE'
                }
            });

            // 3. Docker Konteynerini Oluştur ve Başlat
            const deployment = await dockerService.createSiteContainer({
                siteId: site.id,
                templateId: params.templateId,
                slug: slug,
                domain: params.customDomain
            });

            // 4. Durumu ve URL'yi Güncelle
            await prisma.site.update({
                where: { id: site.id },
                data: {
                    deploymentStatus: 'ACTIVE',
                    deploymentUrl: deployment.url
                }
            });

            console.log(`✅ Site provisioned and container started: ${deployment.url}`);
            return { ...site, deploymentUrl: deployment.url };
        } catch (error) {
            console.error('❌ Provisioning failed:', error);
            throw error;
        }
    }
}

export const provisioningService = new ProvisioningService();
