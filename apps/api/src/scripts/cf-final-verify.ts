import axios from 'axios';

async function verifyCloudflare() {
    const token = 'hunLoLL6Xt9wrv3Zzxl7qo-QhCwd7KVzJ3heBnwD';

    console.log('--- Step 1: Verify Token Integrity ---');
    try {
        const res = await axios.get('https://api.cloudflare.com/client/v4/user/tokens/verify', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        console.log('Token Status:', res.data.result.status);
    } catch (err: any) {
        console.error('Token Verify Error:', err.response?.data || err.message);
    }

    console.log('\n--- Step 2: List Zones ---');
    let zoneId = '';
    try {
        const res = await axios.get('https://api.cloudflare.com/client/v4/zones', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        res.data.result.forEach((z: any) => {
            console.log(`Zone: ${z.name}, ID: ${z.id}`);
            if (z.name === 'digitalcrossmarketing.com') zoneId = z.id;
        });
    } catch (err: any) {
        console.error('Zone List Error:', err.response?.data || err.message);
    }

    if (zoneId) {
        console.log(`\n--- Step 3: Test DNS Permissions for ${zoneId} ---`);
        try {
            const res = await axios.get(`https://api.cloudflare.com/client/v4/zones/${zoneId}/dns_records`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            console.log('Successfully listed DNS records. Count:', res.data.result.length);
        } catch (err: any) {
            console.error('DNS Access Error:', err.response?.data || err.message);
        }
    }
}

verifyCloudflare();
