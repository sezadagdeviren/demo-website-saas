import { getCloudflareClient } from '../services/cloudflareClient';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../../../.env.local') });

async function setupSubdomain() {
    // Test için bir alt alan adı seçelim
    const subdomain = 'demo-site';
    const mainDomain = process.env.MAIN_DOMAIN || 'digitalcrossmarketing.com';
    const fullDomain = `${subdomain}.${mainDomain}`;

    console.log(`--- Setting up Subdomain Routing for: ${fullDomain} ---`);

    try {
        const cf = getCloudflareClient();
        const tunnelId = process.env.CLOUDFLARE_TUNNEL_ID;

        if (!tunnelId) {
            console.error('Error: CLOUDFLARE_TUNNEL_ID is missing');
            return;
        }

        // 1. Ana domainin Zone ID'sini alalım
        const zone = await cf.getZone(mainDomain);
        if (!zone) {
            throw new Error(`Zone for ${mainDomain} not found`);
        }

        // 2. CNAME kaydı oluşturalım: demo-site -> tunnel-id.cfargotunnel.com
        console.log(`Creating CNAME record: ${subdomain} -> ${tunnelId}.cfargotunnel.com...`);
        await cf.createDNSRecord(zone.id, {
            type: 'CNAME',
            name: subdomain,
            content: `${tunnelId}.cfargotunnel.com`,
            proxied: true
        });

        // 3. Tünel Ingress kuralını ekleyelim
        console.log(`Adding tunnel ingress rule: ${fullDomain} -> http://localhost:80...`);
        await cf.addTunnelIngressRule(tunnelId, fullDomain, 'http://localhost:80');

        console.log(`\n✅ Success! ${fullDomain} is now live via Cloudflare Tunnel.`);
        console.log(`You can now visit https://${fullDomain} (birkaç dakika içinde aktif olur)`);

    } catch (error: any) {
        console.error('\n❌ Setup Failed:', error.message);
    }
}

setupSubdomain();
