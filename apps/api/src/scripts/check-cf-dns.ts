import axios from 'axios';

async function checkCloudflare() {
    const token = 'hunLoLL6Xt9wrv3Zzxl7qo-QhCwd7KVzJ3heBnwD';
    const zoneId = '9c1a00b6f3dbabb880aa80986b19b488'; // digitalcrossmarketing.com

    console.log(`Testing DNS record listing for zone ${zoneId}...`);
    try {
        const response = await axios.get(`https://api.cloudflare.com/client/v4/zones/${zoneId}/dns_records`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            }
        });

        if (response.data.success) {
            console.log('Success! Found records:');
            response.data.result.slice(0, 5).forEach((r: any) => {
                console.log(`- ${r.name} (${r.type}) -> ${r.content}`);
            });
        } else {
            console.error('Failed:', response.data.errors);
        }
    } catch (error: any) {
        console.error('Error:', error.response?.data || error.message);
    }
}

checkCloudflare();
