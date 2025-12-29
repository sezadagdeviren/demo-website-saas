import Docker from 'dockerode';
import { env } from '@demo-saas/config';
import fs from 'fs/promises';
import path from 'path';
import yaml from 'js-yaml';

export class DockerService {
    private docker: Docker;
    private configDir: string;

    constructor() {
        this.docker = new Docker({ socketPath: '/var/run/docker.sock' });
        this.configDir = path.join(process.cwd(), '../../gateway/traefik/dynamic');
    }

    /**
   * Yeni bir site için yönlendirme oluşturur (Shared Application Modu)
   */
    async createSiteContainer(params: {
        siteId: string;
        templateId: string;
        slug: string;
        domain?: string;
    }) {
        const { siteId, slug, domain } = params;
        const host = domain || `${slug}.${process.env.MAIN_DOMAIN || 'localhost'}`;
        const sharedContainerName = `demo-saas-shared-app`;

        try {
            console.log(`🚀 Provisioning site ${slug} in Shared App mode...`);

            // Traefik Dynamic Config (YAML)
            // Tüm müşterileri aynı 'demo-saas-shared-app' konteynerine yönlendiriyoruz
            const traefikConfig = {
                http: {
                    routers: {
                        [`router-${slug}`]: {
                            rule: `Host(\`${host}\`)`,
                            service: `shared-app-service`, // Tek bir servis tanımı yeterli
                            entryPoints: ['web']
                        }
                    },
                    services: {
                        [`shared-app-service`]: {
                            loadBalancer: {
                                servers: [{ url: `http://${sharedContainerName}:3000` }]
                            }
                        }
                    }
                }
            };

            await fs.mkdir(this.configDir, { recursive: true });
            await fs.writeFile(
                path.join(this.configDir, `${slug}.yml`),
                yaml.dump(traefikConfig)
            );

            console.log(`✅ Traefik route created for: ${host} -> Shared App`);

            return {
                containerId: "shared", // Artık gerçek bir ID yok
                url: `http://${host}`
            };
        } catch (error) {
            console.error('❌ Provisioning Error:', error);
            throw error;
        }
    }

    async stopAndRemoveContainer(slug: string) {
        try {
            // Sadece yönlendirme dosyasını siliyoruz, ana uygulama çalışmaya devam ediyor
            await fs.unlink(path.join(this.configDir, `${slug}.yml`)).catch(() => { });
            console.log(`🗑️ Route removed for: ${slug}`);
        } catch (error) {
            console.warn(`⚠️ Could not remove route for ${slug}:`, error);
        }
    }
}

export const dockerService = new DockerService();
