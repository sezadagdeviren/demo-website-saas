import { MetadataRoute } from 'next';
import { headers } from 'next/headers';
import { getSiteContent } from '@/lib/content';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const host = headers().get('host') || 'digitalcrossmarketing.com';
    const protocol = host.includes('localhost') || host.includes('127.0.0.1') ? 'http' : 'https';
    const baseUrl = `${protocol}://${host}`;

    const config = await getSiteContent(host);

    const posts = config?.content.posts.map((post) => ({
        url: `${baseUrl}/post/${post.slug}`,
        lastModified: post.lastUpdated || post.date,
        changeFrequency: 'weekly' as const,
        priority: 0.8,
    })) || [];

    return [
        {
            url: baseUrl,
            lastModified: new Date(),
            changeFrequency: 'daily',
            priority: 1,
        },
        ...posts,
    ];
}
