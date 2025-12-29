import Docker from 'dockerode';

async function run() {
    const docker = new Docker({ socketPath: '/var/run/docker.sock' });
    const containers = await docker.listContainers({ all: true });

    const tenantContainers = containers.filter(c => c.Names[0].startsWith('/tenant-'));

    console.log(`Found ${tenantContainers.length} tenant containers.`);

    for (const c of tenantContainers) {
        const name = c.Names[0].replace('/', '');
        // Extract domain from name if possible
        // Name format: tenant-siteId-domain-with-hyphens
        const parts = name.split('-');
        if (parts.length < 3) continue;

        const siteId = parts[1];
        // The rest is the domain, but it has hyphens. We need the real domain.
        // Let's look at the Labels if we saved it there.
        const domain = c.Labels['demo-saas.domain'];
        if (!domain) {
            console.log(`Skipping ${name}: No domain label found.`);
            continue;
        }

        console.log(`Fixing labels for ${name} (${domain})...`);

        // Dockerode doesn't have an "update labels" method without recreating.
        // So we'll stop, remove, and let the provisioningService or a manual command recreate it if needed.
        // OR, we can try to use dockerService.provisionContainer again.

        console.log(`Suggestion: Rebuild/Restart ${name} with the new Traefik labels.`);
    }
}
run();
