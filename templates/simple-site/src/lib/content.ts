import prisma from './prisma';
import { SiteConfig, BlogPost } from '../types/blog';

export async function getSiteContent(host: string | null): Promise<SiteConfig | null> {
    try {
        const safeHost = host || '';
        const slug = safeHost.split('.')[0] || 'default';

        const site = await prisma.site.findFirst({
            where: {
                OR: [
                    { slug: slug },
                    { domains: { some: { domain: safeHost } } }
                ]
            },
            include: {
                configuration: true
            }
        });

        if (!site || !site.configuration) return null;

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const config = site.configuration as any;
        const contentData = config.contentData || {};

        const siteName = site.name || 'Editorial Blog';

        return {
            siteName: siteName,
            brand: {
                logo: config.logoUrl || '',
                favicon: config.faviconUrl || '',
                primaryColor: config.primaryColor || '#000000',
                secondaryColor: config.secondaryColor || '#ffffff'
            },
            visual: config.visualContent || {
                heroTitle: siteName,
                heroSubtitle: 'Professional Investigative Archive',
                heroBanner: ''
            },
            content: {
                posts: contentData.posts || [],
                authors: contentData.authors || [],
                categories: contentData.categories || []
            },
            typography: config.typography || {
                fontPrimary: 'Inter',
                fontSerif: 'Newsreader'
            },
            seo: {
                defaultTitle: config.seoTitle || siteName,
                defaultDescription: config.seoDescription || config.visualContent?.heroSubtitle || 'Editorial content and research platform.',
                siteUrl: `https://${safeHost}`,
                organizationName: siteName,
                logoUrl: config.logoUrl || ''
            }
        };
    } catch (error) {
        console.error('Error fetching site content:', error);

        // Build-time fallback to prevent build failure if DB is unreachable
        if (process.env.NEXT_BUILD === 'true') {
            return {
                siteName: 'Editorial Blog',
                brand: { logo: '', favicon: '', primaryColor: '#000000', secondaryColor: '#ffffff' },
                visual: { heroTitle: 'Editorial Blog', heroSubtitle: 'Archive', heroBanner: '' },
                content: { posts: [], authors: [], categories: [] },
                typography: { fontPrimary: 'Inter', fontSerif: 'Newsreader' },
                seo: { defaultTitle: 'Blog', defaultDescription: 'Archive', siteUrl: '', organizationName: 'Blog', logoUrl: '' }
            };
        }
        return null;
    }
}

export async function getPostBySlug(host: string, slug: string): Promise<BlogPost | null> {
    const siteContent = await getSiteContent(host);
    if (!siteContent) return null;

    return siteContent.content.posts.find(p => p.slug === slug) || null;
}

export async function getPostsByCategory(host: string, category: string): Promise<BlogPost[]> {
    const siteContent = await getSiteContent(host);
    if (!siteContent) return [];

    return siteContent.content.posts.filter(p => p.category.toLowerCase() === category.toLowerCase());
}
