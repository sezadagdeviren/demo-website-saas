import { getCloudflareClient } from '../services/cloudflareClient';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../../../.env.local') });

async function run() {
    try {
        const cf = getCloudflareClient();
        const tunnelId = process.env.CLOUDFLARE_TUNNEL_ID;
        if (!tunnelId) throw new Error('TUNNEL_ID missing');

        const domains = [
            'demo-site.digitalcrossmarketing.com',
            'one-click-demo.digitalcrossmarketing.com',
            'api.digitalcrossmarketing.com',
            'admin.digitalcrossmarketing.com',
            'www.digitalcrossmarketing.com',
            'digitalcrossmarketing.com',
            'ultra-demo.digitalcrossmarketing.com',
            'final-test.digitalcrossmarketing.com',
            'real-test-1766986212.digitalcrossmarketing.com'
        ];

        console.log('Fetching current config...');
        const config = await cf.getTunnelConfig(tunnelId);
        let ingress = config.config?.ingress || [];

        console.log('Batch updating ingress rules to use Traefik Gateway (port 80)...');

        for (const domain of domains) {
            // Remove existing
            ingress = ingress.filter((r: any) => r.hostname !== domain);
            // Add new
            ingress.unshift({ hostname: domain, service: 'http://127.0.0.1:80' });
        }

        // Ensure catch-all 404 is at the end
        ingress = ingress.filter((r: any) => r.hostname || r.service !== 'http_status:404');
        ingress.push({ service: 'http_status:404' });

        console.log('Updating Tunnel on Cloudflare...');
        await cf.updateTunnelConfig(tunnelId, { config: { ...config.config, ingress } });

        console.log('✅ All rules updated to port 80!');
    } catch (e: any) {
        console.error(e.message);
    }
}
run();
