import { PrismaClient } from '@prisma/client';

export async function seedPlans(prisma: PrismaClient) {
    const freePlan = await prisma.plan.upsert({
        where: { id: 'plan_free' },
        update: {},
        create: {
            id: 'plan_free',
            name: 'Free',
            description: 'Basic features for small projects',
            price: 0,
            interval: 'MONTHLY',
            features: {
                sites: 1,
                storage: '500MB',
                bandwidth: '10GB',
                customDomain: false,
                templates: ['LANDING'],
            },
            isActive: true,
        },
    });

    const proPlan = await prisma.plan.upsert({
        where: { id: 'plan_pro' },
        update: {},
        create: {
            id: 'plan_pro',
            name: 'Pro',
            description: 'Advanced features for professionals',
            price: 29,
            interval: 'MONTHLY',
            features: {
                sites: 3,
                storage: '5GB',
                bandwidth: '50GB',
                customDomain: true,
                templates: ['LANDING', 'PORTFOLIO', 'BLOG'],
            },
            isActive: true,
        },
    });

    const businessPlan = await prisma.plan.upsert({
        where: { id: 'plan_business' },
        update: {},
        create: {
            id: 'plan_business',
            name: 'Business',
            description: 'Complete solution for businesses',
            price: 79,
            interval: 'MONTHLY',
            features: {
                sites: 10,
                storage: '20GB',
                bandwidth: '200GB',
                customDomain: true,
                templates: ['LANDING', 'PORTFOLIO', 'BLOG', 'ECOMMERCE'],
            },
            isActive: true,
        },
    });

    console.log('Created plans');

    return { freePlan, proPlan, businessPlan };
}
