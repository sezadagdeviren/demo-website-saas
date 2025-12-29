import { prisma } from '@demo-saas/database';

async function main() {
    const email = 'admin@example.com';
    console.log(`🚀 Updating role for ${email} to SUPER_ADMIN...`);

    const user = await prisma.user.update({
        where: { email },
        data: { role: 'SUPER_ADMIN' }
    });

    console.log(`✅ Updated! User: ${user.name}, New Role: ${user.role}`);
}

main()
    .catch((e) => {
        console.error('❌ Error updating role:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
