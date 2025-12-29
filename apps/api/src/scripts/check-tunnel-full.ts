import axios from 'axios';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../../../.env.local') });

const API_TOKEN = process.env.CLOUDFLARE_API_TOKEN;
const ACCOUNT_ID = process.env.CLOUDFLARE_ACCOUNT_ID;
const TUNNEL_ID = '23095195-01f9-4666-86bf-af8ebc37f100';

async function checkTunnel() {
    console.log('--- Checking Cloudflare Tunnel ---');
    console.log('Token:', API_TOKEN?.substring(0, 5) + '...');
    console.log('Account ID:', ACCOUNT_ID);
    console.log('Tunnel ID:', TUNNEL_ID);

    try {
        const response = await axios.get(
            `https://api.cloudflare.com/client/v4/accounts/${ACCOUNT_ID}/cfd_tunnel/${TUNNEL_ID}`,
            {
                headers: {
                    'Authorization': `Bearer ${API_TOKEN}`,
                    'Content-Type': 'application/json',
                },
            }
        );

        console.log('Tunnel Info:', JSON.stringify(response.data, null, 2));

        const configResponse = await axios.get(
            `https://api.cloudflare.com/client/v4/accounts/${ACCOUNT_ID}/cfd_tunnel/${TUNNEL_ID}/configurations`,
            {
                headers: {
                    'Authorization': `Bearer ${API_TOKEN}`,
                    'Content-Type': 'application/json',
                },
            }
        );

        console.log('Tunnel Configuration:', JSON.stringify(configResponse.data, null, 2));

    } catch (error: any) {
        console.error('Error:', error.response?.data || error.message);
    }
}

checkTunnel();
