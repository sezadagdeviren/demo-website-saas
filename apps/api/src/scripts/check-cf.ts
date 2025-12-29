import axios from 'axios';

async function checkCloudflare() {
    const token = 'hunLoLL6Xt9wrv3Zzxl7qo-QhCwd7KVzJ3heBnwD';

    console.log('Testing Cloudflare Token...');
    try {
        const response = await axios.get('https://api.cloudflare.com/client/v4/zones', {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            }
        });

        if (response.data.success) {
            console.log('Success! Found zones:');
            response.data.result.forEach((z: any) => {
                console.log(`- ${z.name} (ID: ${z.id}, Account ID: ${z.account.id})`);
            });
        } else {
            console.error('Failed:', response.data.errors);
        }
    } catch (error: any) {
        console.error('Error:', error.response?.data || error.message);
    }
}

checkCloudflare();
