import { getCloudflareClient } from '../services/cloudflareClient';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../../../.env.local') });

async function setupDomain() {
    const domain = 'landingpagedeneme.com';
    console.log(`--- Setting up Tunnel Routing for: ${domain} ---`);

    try {
        const cf = getCloudflareClient();
        if (!process.env.CLOUDFLARE_TUNNEL_ID) {
            console.error('Error: CLOUDFLARE_TUNNEL_ID is missing in .env.local');
            return;
        }

        console.log('Tunnel ID:', process.env.CLOUDFLARE_TUNNEL_ID);

        await cf.setupTunnelCustomDomain(domain, 'http://localhost:80');

        console.log(`\n✅ Success! ${domain} has been added to Cloudflare Tunnel.`);
        console.log(`DNS CNAME record created and Ingress rule added to point to http://localhost:80 (Traefik).`);

    } catch (error: any) {
        console.error('\n❌ Setup Failed:', error.message);
        console.log('\nPossible Solution:');
        console.log('Ensure your Cloudflare API Token has "Cloudflare Tunnel" permissions in the Zero Trust section of the Cloudflare Dashboard.');
    }
}

setupDomain();
