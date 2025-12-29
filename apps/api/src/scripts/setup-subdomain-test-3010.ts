import { getCloudflareClient } from '../services/cloudflareClient';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../../../.env.local') });

async function update() {
    try {
        const cf = getCloudflareClient();
        const tunnelId = process.env.CLOUDFLARE_TUNNEL_ID;
        if (!tunnelId) throw new Error('TUNNEL_ID missing');

        console.log('Redirecting demo-site.digitalcrossmarketing.com directly to 127.0.0.1:3010 (Bypassing Traefik)...');
        await cf.addTunnelIngressRule(tunnelId, 'demo-site.digitalcrossmarketing.com', 'http://127.0.0.1:3010');
        console.log('✅ Done!');
    } catch (e: any) {
        console.error(e.message);
    }
}
update();
