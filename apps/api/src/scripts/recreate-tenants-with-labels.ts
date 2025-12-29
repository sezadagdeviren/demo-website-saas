import Docker from 'dockerode';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../../../.env.local') });

const docker = new Docker({ socketPath: '/var/run/docker.sock' });

async function run() {
    const containers = await docker.listContainers({ all: true });
    const tenants = containers.filter(c => c.Names[0].startsWith('/tenant-'));

    for (const c of tenants) {
        const name = c.Names[0].replace('/', '');
        const id = c.Id;
        const info = await docker.getContainer(id).inspect();

        const domain = c.Labels['demo-saas.domain'] || info.Config.Labels['demo-saas.domain'];
        const siteId = c.Labels['demo-saas.tenant-id'] || info.Config.Labels['demo-saas.tenant-id'];

        if (!domain || !siteId) {
            console.log(`Skipping ${name}: Missing labels.`);
            continue;
        }

        console.log(`Recreating ${name} (${domain}) with Traefik labels...`);

        try {
            const existing = docker.getContainer(name);
            await existing.stop().catch(() => { });
            await existing.remove().catch(() => { });
            console.log(`Cleaned up existing container ${name}`);
        } catch (e) { }

        try {
            await docker.getContainer(id).stop().catch(() => { });
            await docker.getContainer(id).remove().catch(() => { });
        } catch (e) { }

        // We use the same config but add Traefik labels
        const labels: any = {
            ...info.Config.Labels,
            'traefik.enable': 'true',
            [`traefik.http.routers.${name}.rule`]: `Host(\`${domain}\`)`,
            [`traefik.http.routers.${name}.entrypoints`]: 'web',
            [`traefik.http.services.${name}.loadbalancer.server.port`]: '3004' // Default for landing
        };

        const newContainer = await docker.createContainer({
            Image: info.Config.Image,
            name: name,
            Env: info.Config.Env,
            Labels: labels,
            HostConfig: {
                RestartPolicy: { Name: 'always' },
                NetworkMode: 'demo-website-saas_internal-network'
                // No PortBindings! Routing via Traefik.
            }
        });

        await newContainer.start();
        console.log(`✅ Recreated ${name}`);
    }
}
run();
