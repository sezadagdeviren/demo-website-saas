import { MetadataRoute } from 'next';
import { headers } from 'next/headers';

export default async function robots(): Promise<MetadataRoute.Robots> {
    const host = headers().get('host') || 'digitalcrossmarketing.com';
    const protocol = host.includes('localhost') || host.includes('127.0.0.1') ? 'http' : 'https';

    return {
        rules: {
            userAgent: '*',
            allow: '/',
            disallow: ['/api/', '/admin/'],
        },
        sitemap: `${protocol}://${host}/sitemap.xml`,
    };
}
