
import { prisma } from '@demo-saas/database';

async function main() {
    console.log('🔍 Checking connected database for users...');

    try {
        const userCount = await prisma.user.count();
        console.log(`✅ Total Users Found: ${userCount}`);

        if (userCount > 0) {
            console.log('📋 Recent Users:');
            const users = await prisma.user.findMany({
                take: 5,
                orderBy: { createdAt: 'desc' },
                include: {
                    sessions: true
                }
            });

            users.forEach(u => {
                console.log(`\n- User: ${u.name} (${u.email})`);
                console.log(`  ID: ${u.id}`);
                console.log(`  Status: ${u.status}`);
                console.log(`  Role: ${u.role}`);
                console.log(`  Created: ${u.createdAt}`);
                console.log(`  Sessions: ${u.sessions.length} active sessions`);
            });
        } else {
            console.log('⚠️ No users found in the database. Registration might not be working or no one has registered yet.');
        }
    } catch (error) {
        console.error('❌ Error connecting to database or querying users:', error);
    } finally {
        await prisma.$disconnect();
    }
}

main();
