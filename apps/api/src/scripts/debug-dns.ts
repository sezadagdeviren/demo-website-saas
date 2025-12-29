import { getCloudflareClient } from '../services/cloudflareClient';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env.local') });

async function run() {
    try {
        const cf = getCloudflareClient();
        const zone = await cf.getZone('digitalcrossmarketing.com');
        if (zone) {
            const records = await cf.listDNSRecords(zone.id);
            const filtered = records.filter((r: any) =>
                r.name.includes('one-click-demo') || r.name.includes('demo-site')
            );
            console.log(JSON.stringify(filtered, null, 2));
        } else {
            console.log('Zone not found');
        }
    } catch (e: any) {
        console.error(e.message);
    }
}
run();
