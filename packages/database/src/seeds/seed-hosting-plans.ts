const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const plan = await prisma.hostingPlan.upsert({
        where: { id: 'test_hosting_plan' },
        update: {},
        create: {
            id: 'test_hosting_plan',
            name: 'Starter Hosting',
            description: 'Ideal for small landing pages',
            price: 10,
            cpu: '0.5 Core',
            ram: '512 MB',
            disk: '5 GB',
            features: { sites: 1, ssl: true },
            isActive: true
        }
    });
    console.log('Created Hosting Plan:', plan.id);
}

main().catch(console.error).finally(() => prisma.$disconnect());
