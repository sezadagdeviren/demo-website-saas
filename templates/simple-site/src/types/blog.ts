export interface Author {
    id: string;
    name: string;
    bio: string;
    photo: string;
    expertise: string[];
    social: {
        twitter?: string;
        linkedin?: string;
        instagram?: string;
        website?: string;
    };
}

export interface FAQItem {
    question: string;
    answer: string;
}

export interface BlogPost {
    id: string;
    slug: string;
    title: string;
    excerpt: string;
    content: string;
    authorId: string;
    date: string;
    lastUpdated?: string;
    category: string;
    tags: string[];
    image: string;
    readTime: string;
    isFeatured?: boolean;
    type: 'Guide' | 'Analysis' | 'Case Study' | 'News';

    // SEO Specific
    metaTitle?: string;
    metaDescription?: string;
    canonicalUrl?: string;
    keywords: string[];
    faqs?: FAQItem[];
}

export interface SiteConfig {
    siteName: string;
    brand: {
        logo: string;
        favicon: string;
        primaryColor: string;
        secondaryColor: string;
    };
    visual: {
        heroTitle: string;
        heroSubtitle: string;
        heroBanner: string;
    };
    content: {
        posts: BlogPost[];
        authors: Author[];
        categories: string[];
    };
    typography: {
        fontPrimary: string;
        fontSerif: string;
    };
    seo: {
        defaultTitle: string;
        defaultDescription: string;
        siteUrl: string;
        organizationName: string;
        logoUrl: string;
    };
}
