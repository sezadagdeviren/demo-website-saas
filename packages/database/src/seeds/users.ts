import { PrismaClient } from '@prisma/client';
import { hash } from 'bcryptjs';

export async function seedUsers(prisma: PrismaClient) {
    // Create admin user
    const adminPassword = await hash('SuperAdmin123!', 10);
    const admin = await prisma.user.upsert({
        where: { email: 'admin@example.com' },
        update: {
            password: adminPassword,
            role: 'SUPER_ADMIN',
        },
        create: {
            email: 'admin@example.com',
            name: 'Admin User',
            password: adminPassword,
            role: 'SUPER_ADMIN',
            isEmailVerified: true,
        },
    });

    console.log(`Created admin user: ${admin.email}`);

    // Create demo user
    const userPassword = await hash('demo123', 10);
    const user = await prisma.user.upsert({
        where: { email: 'demo@example.com' },
        update: {},
        create: {
            email: 'demo@example.com',
            name: 'Demo User',
            password: userPassword,
            role: 'USER',
            isEmailVerified: true,
        },
    });

    console.log(`Created demo user: ${user.email}`);

    return { admin, user };
}
