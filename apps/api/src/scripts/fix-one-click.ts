import { getCloudflareClient } from '../services/cloudflareClient';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../../../.env.local') });

async function run() {
    try {
        const cf = getCloudflareClient();
        const tunnelId = process.env.CLOUDFLARE_TUNNEL_ID;
        if (!tunnelId) throw new Error('TUNNEL_ID missing');

        console.log('Restoring demo-site to 3004. Trying one-click-demo on localhost:3010...');
        await cf.addTunnelIngressRule(tunnelId, 'demo-site.digitalcrossmarketing.com', 'http://127.0.0.1:3004');
        await cf.addTunnelIngressRule(tunnelId, 'one-click-demo.digitalcrossmarketing.com', 'http://localhost:3010');
        console.log('✅ Done!');
    } catch (e: any) {
        console.error(e.message);
    }
}
run();
