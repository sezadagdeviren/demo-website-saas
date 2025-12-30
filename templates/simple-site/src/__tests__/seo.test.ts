import { describe, it, expect } from 'vitest';
import { generateBlogPostMetadata } from '../utils/seo';
import { BlogPost, SiteConfig } from '../types/blog';

describe('SEO Utilities', () => {
    const mockPost: BlogPost = {
        id: '1',
        slug: 'test-post',
        title: 'Test Title',
        excerpt: 'Test Excerpt',
        content: 'Content',
        authorId: 'admin',
        date: '2024-01-01',
        category: 'Tech',
        tags: ['nextjs'],
        image: 'https://example.com/image.jpg',
        readTime: '5 min',
        type: 'Guide',
        keywords: ['test']
    };

    const mockConfig: SiteConfig = {
        siteName: 'Blog',
        brand: { logo: '', favicon: '', primaryColor: '#000', secondaryColor: '#fff' },
        visual: { heroTitle: '', heroSubtitle: '', heroBanner: '' },
        typography: { fontPrimary: 'Inter', fontSerif: 'Newsreader' },
        content: { posts: [], authors: [], categories: [] },
        seo: {
            defaultTitle: 'Blog',
            defaultDescription: 'Premium blog',
            siteUrl: 'https://blog.com',
            organizationName: 'Blog Corp',
            logoUrl: 'https://blog.com/logo.png'
        }
    };

    it('should generate correct metadata title', () => {
        const metadata = generateBlogPostMetadata(mockPost, mockConfig);
        expect(metadata.title).toBe('Test Title | Blog');
    });

    it('should use metaTitle if provided', () => {
        const postWithMeta = { ...mockPost, metaTitle: 'SEO Title' };
        const metadata = generateBlogPostMetadata(postWithMeta, mockConfig);
        expect(metadata.title).toBe('SEO Title');
    });

    it('should generate correct canonical URL', () => {
        const metadata = generateBlogPostMetadata(mockPost, mockConfig);
        expect(metadata.alternates?.canonical).toBe('https://blog.com/post/test-post');
    });
});
