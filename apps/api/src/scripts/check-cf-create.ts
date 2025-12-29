import axios from 'axios';

async function checkCloudflare() {
    const token = 'hunLoLL6Xt9wrv3Zzxl7qo-QhCwd7KVzJ3heBnwD';
    const zoneId = '9c1a00b6f3dbabb880aa80986b19b488'; // digitalcrossmarketing.com

    console.log(`Testing DNS record creation (dummy) for zone ${zoneId}...`);
    try {
        const response = await axios.post(`https://api.cloudflare.com/client/v4/zones/${zoneId}/dns_records`, {
            type: 'A',
            name: 'test-agent-' + Math.floor(Math.random() * 1000),
            content: '1.2.3.4',
            ttl: 3600,
            proxied: false
        }, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            }
        });

        if (response.data.success) {
            console.log('Success! Created record ID:', response.data.result.id);
        } else {
            console.error('Failed:', response.data.errors);
        }
    } catch (error: any) {
        console.error('Error:', error.response?.data || error.message);
    }
}

checkCloudflare();
