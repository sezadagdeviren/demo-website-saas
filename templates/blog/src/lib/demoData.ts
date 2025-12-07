// Demo data for blog template admin
export interface DemoPost {
    id: string;
    title: string;
    slug: string;
    excerpt: string;
    content: string;
    coverImage: string;
    category: string;
    tags: string[];
    author: string;
    publishedAt: string;
    status: 'draft' | 'published';
    views: number;
}

export interface DemoCategory {
    id: string;
    name: string;
    slug: string;
    postCount: number;
}

export interface DemoComment {
    id: string;
    postId: string;
    author: string;
    email: string;
    content: string;
    createdAt: string;
    status: 'pending' | 'approved' | 'spam';
}

// Mock posts
export const demoPosts: DemoPost[] = [
    {
        id: '1',
        title: 'Getting Started with React Hooks',
        slug: 'getting-started-with-react-hooks',
        excerpt: 'Learn how to use React Hooks to build modern, functional components.',
        content: `# Getting Started with React Hooks

React Hooks revolutionized how we write React components. In this comprehensive guide, we'll explore the fundamentals of Hooks and how to use them effectively.

## What are Hooks?

Hooks are functions that let you "hook into" React state and lifecycle features from function components...`,
        coverImage: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800',
        category: 'React',
        tags: ['React', 'JavaScript', 'Web Development'],
        author: 'John Doe',
        publishedAt: '2024-03-10',
        status: 'published',
        views: 1234,
    },
    {
        id: '2',
        title: 'TypeScript Best Practices 2024',
        slug: 'typescript-best-practices-2024',
        excerpt: 'Discover the best practices for writing clean, maintainable TypeScript code.',
        content: '# TypeScript Best Practices\n\nTypeScript has become...',
        coverImage: 'https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=800',
        category: 'TypeScript',
        tags: ['TypeScript', 'Programming'],
        author: 'John Doe',
        publishedAt: '2024-03-08',
        status: 'published',
        views: 856,
    },
    {
        id: '3',
        title: 'Building RESTful APIs with Node.js',
        slug: 'building-restful-apis-nodejs',
        excerpt: 'A complete guide to creating scalable REST APIs using Node.js and Express.',
        content: '# Building RESTful APIs\n\nNode.js is perfect for...',
        coverImage: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800',
        category: 'Backend',
        tags: ['Node.js', 'API', 'Backend'],
        author: 'John Doe',
        publishedAt: '2024-03-05',
        status: 'draft',
        views: 0,
    },
];

// Mock categories
export const demoCategories: DemoCategory[] = [
    { id: '1', name: 'React', slug: 'react', postCount: 5 },
    { id: '2', name: 'TypeScript', slug: 'typescript', postCount: 3 },
    { id: '3', name: 'Backend', slug: 'backend', postCount: 4 },
    { id: '4', name: 'CSS', slug: 'css', postCount: 2 },
];

// Mock comments
export const demoComments: DemoComment[] = [
    {
        id: '1',
        postId: '1',
        author: 'Alice Smith',
        email: 'alice@example.com',
        content: 'Great article! Very helpful for understanding Hooks.',
        createdAt: '2024-03-11T10:30:00Z',
        status: 'approved',
    },
    {
        id: '2',
        postId: '1',
        author: 'Bob Johnson',
        email: 'bob@example.com',
        content: 'Thanks for sharing this!',
        createdAt: '2024-03-11T14:20:00Z',
        status: 'pending',
    },
];

export const demoBlogSettings = {
    blogName: 'My Tech Blog',
    tagline: 'Thoughts on web development and technology',
    author: 'John Doe',
    authorBio: 'Full-stack developer passionate about modern web technologies',
    socialLinks: {
        twitter: 'https://twitter.com/johndoe',
        github: 'https://github.com/johndoe',
    },
};

export class DemoBlogDataService {
    private static postsCache = [...demoPosts];
    private static categoriesCache = [...demoCategories];
    private static commentsCache = [...demoComments];

    // Posts
    static getPosts() {
        return this.postsCache;
    }

    static getPost(id: string) {
        return this.postsCache.find(p => p.id === id);
    }

    static addPost(post: Omit<DemoPost, 'id' | 'views'>) {
        const newPost: DemoPost = {
            ...post,
            id: Date.now().toString(),
            views: 0,
        };
        this.postsCache.push(newPost);
        return newPost;
    }

    static updatePost(id: string, updates: Partial<DemoPost>) {
        const index = this.postsCache.findIndex(p => p.id === id);
        if (index === -1) return null;

        this.postsCache[index] = {
            ...this.postsCache[index],
            ...updates,
        };
        return this.postsCache[index];
    }

    static deletePost(id: string) {
        const index = this.postsCache.findIndex(p => p.id === id);
        if (index === -1) return false;

        this.postsCache.splice(index, 1);
        return true;
    }

    // Categories
    static getCategories() {
        return this.categoriesCache;
    }

    // Comments
    static getComments(postId?: string) {
        if (postId) {
            return this.commentsCache.filter(c => c.postId === postId);
        }
        return this.commentsCache;
    }

    static approveComment(id: string) {
        const comment = this.commentsCache.find(c => c.id === id);
        if (comment) {
            comment.status = 'approved';
        }
        return comment;
    }

    static deleteComment(id: string) {
        const index = this.commentsCache.findIndex(c => c.id === id);
        if (index === -1) return false;

        this.commentsCache.splice(index, 1);
        return true;
    }

    static resetData() {
        this.postsCache = [...demoPosts];
        this.categoriesCache = [...demoCategories];
        this.commentsCache = [...demoComments];
    }
}
