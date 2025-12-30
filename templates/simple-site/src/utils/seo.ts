import { Metadata } from 'next';
import { BlogPost, SiteConfig } from '../types/blog';

export function generateBlogPostMetadata(post: BlogPost, config: SiteConfig): Metadata {
    const title = post.metaTitle || `${post.title} | ${config.siteName}`;
    const description = post.metaDescription || post.excerpt;
    const url = `${config.seo.siteUrl}/post/${post.slug}`;

    return {
        title,
        description,
        alternates: {
            canonical: post.canonicalUrl || url,
        },
        openGraph: {
            title,
            description,
            url,
            type: 'article',
            publishedTime: post.date,
            modifiedTime: post.lastUpdated || post.date,
            authors: [post.authorId],
            images: [
                {
                    url: post.image,
                    width: 1200,
                    height: 630,
                    alt: post.title,
                },
            ],
        },
        twitter: {
            card: 'summary_large_image',
            title,
            description,
            images: [post.image],
        },
    };
}

export function generateArticleSchema(post: BlogPost, config: SiteConfig) {
    return {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: post.title,
        description: post.excerpt,
        image: post.image,
        datePublished: post.date,
        dateModified: post.lastUpdated || post.date,
        author: {
            '@type': 'Person',
            name: config.content.authors.find(a => a.id === post.authorId)?.name || 'Admin',
        },
        publisher: {
            '@type': 'Organization',
            name: config.seo.organizationName,
            logo: {
                '@type': 'ImageObject',
                url: config.seo.logoUrl,
            },
        },
        mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': `${config.seo.siteUrl}/post/${post.slug}`,
        },
    };
}

export function generateBreadcrumbSchema(items: { name: string; item: string }[]) {
    return {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: items.map((item, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: item.name,
            item: item.item,
        })),
    };
}
