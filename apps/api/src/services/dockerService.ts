import Docker from 'dockerode';
import { logger } from '../utils/logger';
import { prisma } from '@demo-saas/database';

export interface ContainerConfig {
    siteId: string;
    domain: string;
    cpu: string; // e.g. "2 Cores"
    ram: string; // e.g. "4 GB"
    image?: string;
    appPort: number;
    databaseUrl?: string; // Isolated database for this tenant
}

export class DockerService {
    private docker: Docker;

    constructor() {
        // Connect to local docker engine
        this.docker = new Docker({ socketPath: '/var/run/docker.sock' });
    }

    /**
     * Parse CPU string to NanoCPUs
     * "2 Cores" -> 2 * 10^9
     */
    private parseCpu(cpuStr: string): number {
        const match = cpuStr.match(/(\d+)/);
        if (!match) return 500000000; // Default 0.5 core if parsing fails
        const cores = parseInt(match[1]);
        return cores * 1000000000;
    }

    /**
     * Parse RAM string to bytes
     * "4 GB" -> 4 * 1024 * 1024 * 1024
     */
    private parseRam(ramStr: string): number {
        const match = ramStr.match(/(\d+)\s*(GB|MB|KB|B)/i);
        if (!match) return 512 * 1024 * 1024; // Default 512MB

        const value = parseInt(match[1]);
        const unit = match[2].toUpperCase();

        const units: { [key: string]: number } = {
            'B': 1,
            'KB': 1024,
            'MB': 1024 * 1024,
            'GB': 1024 * 1024 * 1024
        };

        return value * (units[unit] || units['MB']);
    }

    /**
     * Create and start a container for a tenant site
     */
    async provisionContainer(config: ContainerConfig) {
        const { siteId, domain, cpu, ram, image = 'nginx:alpine', appPort, databaseUrl } = config;
        // Clean name for docker
        const safeDomain = domain.replace(/\./g, '-');
        const containerName = `tenant-${siteId}-${safeDomain}`;

        logger.info(`[DOCKER] Start provisioning for ${domain}. Package limits: CPU ${cpu}, RAM ${ram}`);

        try {
            // 1. Check/Pull Image
            logger.info(`[DOCKER] Checking image ${image}...`);
            try {
                await this.docker.getImage(image).inspect();
            } catch (e) {
                logger.info(`[DOCKER] Image ${image} not found, pulling...`);
                await new Promise((resolve, reject) => {
                    this.docker.pull(image, (err: any, stream: any) => {
                        if (err) return reject(err);
                        this.docker.modem.followProgress(stream, onFinished, onProgress);
                        function onFinished(err: any, output: any) {
                            if (err) return reject(err);
                            resolve(output);
                        }
                        function onProgress(event: any) { }
                    });
                });
            }

            // 2. Check existing
            const containers = await this.docker.listContainers({ all: true });
            const existing = containers.find(c => c.Names.includes(`/${containerName}`));

            if (existing) {
                logger.info(`[DOCKER] Container ${containerName} already exists. Status: ${existing.Status}`);
                if (existing.State !== 'running') {
                    await this.docker.getContainer(existing.Id).start();
                }
                return this.docker.getContainer(existing.Id);
            }

            const nanoCpus = this.parseCpu(cpu);
            const memoryBytes = this.parseRam(ram);

            logger.info(`[DOCKER] Creating container with NanoCPUs: ${nanoCpus}, Memory: ${memoryBytes} bytes`);

            // Prepare Environment Variables
            const envVars = [
                `NODE_ENV=production`,
                `TENANT_ID=${siteId}`,
                `DOMAIN=${domain}`,
                `NEXT_PUBLIC_SITE_SLUG=${domain.split('.')[0]}`,
                `NEXT_PUBLIC_API_URL=${process.env.NEXT_PUBLIC_API_URL || 'https://api.digitalcrossmarketing.com/api/v1'}`
            ];

            if (databaseUrl) {
                envVars.push(`DATABASE_URL=${databaseUrl}`);
                logger.info(`[DOCKER] Setting DATABASE_URL for container: ${databaseUrl.replace(/:[^:]*@/, ':****@')}`);
            }

            // 4. Create and Start Container (No HostPort mapping for isolation)
            const container = await this.docker.createContainer({
                Image: image,
                name: containerName,
                Env: envVars,
                ExposedPorts: {
                    [`${appPort}/tcp`]: {}
                },
                HostConfig: {
                    NanoCpus: nanoCpus,
                    Memory: memoryBytes,
                    RestartPolicy: { Name: 'always' },
                    NetworkMode: 'demo-website-saas_internal-network'
                },
                Labels: {
                    'demo-saas.tenant-id': siteId,
                    'demo-saas.domain': domain,
                    'demo-saas.managed': 'true',
                    // Traefik Labels: This is how Traefik routes traffic to the container
                    'traefik.enable': 'true',
                    [`traefik.http.routers.${containerName}.rule`]: `Host(\`${domain}\`)`,
                    [`traefik.http.routers.${containerName}.entrypoints`]: 'web',
                    [`traefik.http.services.${containerName}.loadbalancer.server.port`]: appPort.toString()
                }
            });

            await (container as any).start();

            logger.info(`[DOCKER] Successfully started container ${containerName} (Routing via Traefik)`);
            return { container };

            // Update site with container info
            await prisma.site.update({
                where: { id: siteId },
                data: {
                    serverId: (container as any).id,
                    serverHostname: containerName,
                    status: 'ACTIVE'
                }
            });

            return container;
        } catch (error: any) {
            logger.error(`[DOCKER] Provision error for ${domain}:`, error.message);
            if (error.code === 'ENOENT' || error.message.includes('connect ENOENT')) {
                logger.warn('[DOCKER] Daemon not found. Skipping (Local Dev Mock Mode)');
                return null;
            } else {
                throw error;
            }
        }
    }

    async stopContainer(siteId: string) {
        // Implementation for stopping/removing containers
    }
}

export const dockerService = new DockerService();
