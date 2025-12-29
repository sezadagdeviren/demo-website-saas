import { PrismaClient } from '@prisma/client';

export async function seedThemes(prisma: PrismaClient) {
    const lightTheme = await prisma.theme.upsert({
        where: { id: 'theme_light' },
        update: {},
        create: {
            id: 'theme_light',
            name: 'Light Theme',
            description: 'Clean and minimal light theme.',
            config: {
                colors: {
                    primary: '#3b82f6',
                    secondary: '#10b981',
                    background: '#ffffff',
                    text: '#1f2937',
                },
                fonts: {
                    heading: 'Inter',
                    body: 'Inter',
                },
            },
            isActive: true,
        },
    });

    const darkTheme = await prisma.theme.upsert({
        where: { id: 'theme_dark' },
        update: {},
        create: {
            id: 'theme_dark',
            name: 'Dark Theme',
            description: 'Modern dark theme with high contrast.',
            config: {
                colors: {
                    primary: '#60a5fa',
                    secondary: '#34d399',
                    background: '#111827',
                    text: '#f9fafb',
                },
                fonts: {
                    heading: 'Inter',
                    body: 'Inter',
                },
            },
            isActive: true,
        },
    });

    console.log('Created themes');

    return { lightTheme, darkTheme };
}
