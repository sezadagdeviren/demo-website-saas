
import { prisma } from '@demo-saas/database';

async function main() {
    console.log('🌱 Seeding default hosting plans...');

    const plans = [
        {
            name: 'Basic',
            description: 'Ideal for small personal sites',
            price: 99.00,
            currency: 'TRY',
            features: {
                diskSpace: '5GB',
                bandwidth: '50GB',
                ssl: true,
                domains: 1,
                support: 'Email'
            }
        },
        {
            name: 'Pro',
            description: 'Best for growing businesses',
            price: 199.00,
            currency: 'TRY',
            features: {
                diskSpace: '20GB',
                bandwidth: 'Unlimited',
                ssl: true,
                domains: 5,
                support: 'Priority Email'
            }
        },
        {
            name: 'Enterprise',
            description: 'Maximum performance and security',
            price: 499.00,
            currency: 'TRY',
            features: {
                diskSpace: '50GB',
                bandwidth: 'Unlimited',
                ssl: true,
                domains: 10,
                support: 'Phone + Email'
            }
        }
    ];

    for (const plan of plans) {
        await prisma.hostingPlan.create({
            data: plan
        });
        console.log(`✅ Created plan: ${plan.name}`);
    }

}

main()
    .catch(e => console.error(e))
    .finally(async () => {
        await prisma.$disconnect();
    });
