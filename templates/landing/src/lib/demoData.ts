// Demo data for landing page template admin
export interface DemoFeature {
    id: string;
    title: string;
    description: string;
    icon: string;
}

export interface DemoTestimonial {
    id: string;
    name: string;
    role: string;
    content: string;
    avatar: string;
}

export interface DemoLead {
    id: string;
    email: string;
    name?: string;
    createdAt: string;
}

// Mock features
export const demoFeatures: DemoFeature[] = [
    {
        id: '1',
        title: 'Fast & Secure',
        description: 'Built with modern technology for speed and security',
        icon: '🚀',
    },
    {
        id: '2',
        title: 'Easy to Use',
        description: 'Intuitive interface that anyone can understand',
        icon: '✨',
    },
    {
        id: '3',
        title: '24/7 Support',
        description: 'Our team is always here to help you',
        icon: '💬',
    },
];

// Mock testimonials
export const demoTestimonials: DemoTestimonial[] = [
    {
        id: '1',
        name: 'John Smith',
        role: 'CEO at TechCorp',
        content: 'This product changed our business completely. Highly recommended!',
        avatar: 'https://i.pravatar.cc/150?img=1',
    },
    {
        id: '2',
        name: 'Sarah Johnson',
        role: 'Marketing Director',
        content: 'Amazing service and great support. Worth every penny!',
        avatar: 'https://i.pravatar.cc/150?img=2',
    },
];

// Mock leads
export const demoLeads: DemoLead[] = [
    {
        id: '1',
        email: 'customer1@example.com',
        name: 'Alice Brown',
        createdAt: '2024-03-15T10:30:00Z',
    },
    {
        id: '2',
        email: 'customer2@example.com',
        createdAt: '2024-03-14T14:20:00Z',
    },
];

// Demo settings
export const demoSiteSettings = {
    siteName: 'My Landing Page',
    tagline: 'The best solution for your needs',
    ctaText: 'Get Started',
    ctaLink: '#signup',
};

export class DemoLandingDataService {
    private static featuresCache = [...demoFeatures];
    private static testimonialsCache = [...demoTestimonials];
    private static leadsCache = [...demoLeads];

    static getFeatures() {
        return this.featuresCache;
    }

    static getTestimonials() {
        return this.testimonialsCache;
    }

    static getLeads() {
        return this.leadsCache;
    }

    static addLead(lead: Omit<DemoLead, 'id' | 'createdAt'>) {
        const newLead: DemoLead = {
            ...lead,
            id: Date.now().toString(),
            createdAt: new Date().toISOString(),
        };
        this.leadsCache.push(newLead);
        return newLead;
    }

    static resetData() {
        this.featuresCache = [...demoFeatures];
        this.testimonialsCache = [...demoTestimonials];
        this.leadsCache = [...demoLeads];
    }
}
