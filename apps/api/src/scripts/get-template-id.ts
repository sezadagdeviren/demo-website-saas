
import { prisma } from '@demo-saas/database';

async function main() {
    const template = await prisma.template.findFirst({
        where: { isActive: true }
    });

    if (template) {
        console.log(template.id);
    } else {
        // Create a dummy template if none exists
        const newTemplate = await prisma.template.create({
            data: {
                name: 'Demo Portfolio Template',
                description: 'A great template',
                type: 'PORTFOLIO',
                isActive: true
            }
        });
        console.log(newTemplate.id);
    }
}

main().then(() => prisma.$disconnect());
