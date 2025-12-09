// Demo data for portfolio - will be replaced by API data

export interface PortfolioData {
    // Hero Section
    hero: {
        name: string;
        title: string;
        subtitle: string;
        description: string;
        image: string;
        ctaButtons: Array<{
            text: string;
            link: string;
            variant: 'primary' | 'outline';
        }>;
    };

    // About Section
    about: {
        title: string;
        description: string;
        image: string;
        stats: Array<{
            label: string;
            value: string;
        }>;
    };

    // Services Section
    services: {
        title: string;
        subtitle: string;
        items: Array<{
            icon: string;
            title: string;
            description: string;
        }>;
    };

    // Projects Section
    projects: {
        title: string;
        subtitle: string;
        items: Array<{
            id: string;
            title: string;
            category: string;
            image: string;
            description: string;
            link?: string;
        }>;
    };

    // Testimonials Section
    testimonials: {
        title: string;
        items: Array<{
            name: string;
            role: string;
            company: string;
            image: string;
            text: string;
            rating: number;
        }>;
    };

    // Contact Section
    contact: {
        title: string;
        subtitle: string;
        email: string;
        phone: string;
        address: string;
        social: Array<{
            platform: string;
            url: string;
            icon: string;
        }>;
    };
}

export const defaultPortfolioData: PortfolioData = {
    hero: {
        name: 'Alex Johnson',
        title: 'Professional Designer',
        subtitle: 'Creative Designer & Developer',
        description: 'I create stunning digital experiences that help businesses stand out in today\'s competitive landscape. Let\'s bring your vision to life.',
        image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=1000',
        ctaButtons: [
            { text: 'View My Work', link: '#projects', variant: 'primary' },
            { text: 'Get In Touch', link: '#contact', variant: 'outline' }
        ]
    },

    about: {
        title: 'About Me',
        description: 'With over 10 years of experience in design and development, I specialize in creating beautiful, functional websites and applications. My passion lies in solving complex problems with simple, elegant solutions.',
        image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=1000',
        stats: [
            { label: 'Years Experience', value: '10+' },
            { label: 'Projects Completed', value: '100+' },
            { label: 'Happy Clients', value: '50+' },
            { label: 'Awards Won', value: '15+' }
        ]
    },

    services: {
        title: 'What I Do',
        subtitle: 'Services I Offer',
        items: [
            {
                icon: '🎨',
                title: 'UI/UX Design',
                description: 'Creating intuitive and beautiful user interfaces that users love.'
            },
            {
                icon: '💻',
                title: 'Web Development',
                description: 'Building responsive, fast, and scalable web applications.'
            },
            {
                icon: '📱',
                title: 'Mobile Apps',
                description: 'Developing native and cross-platform mobile applications.'
            },
            {
                icon: '🚀',
                title: 'Brand Identity',
                description: 'Crafting unique brand identities that stand out.'
            },
            {
                icon: '📊',
                title: 'Digital Marketing',
                description: 'Strategic marketing to grow your online presence.'
            },
            {
                icon: '🎯',
                title: 'Consulting',
                description: 'Expert advice on design and development strategies.'
            }
        ]
    },

    projects: {
        title: 'My Work',
        subtitle: 'Featured Projects',
        items: [
            {
                id: '1',
                title: 'E-commerce Platform',
                category: 'Web Development',
                image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=1000',
                description: 'A modern e-commerce platform with advanced features.',
                link: '#'
            },
            {
                id: '2',
                title: 'Mobile Banking App',
                category: 'Mobile App',
                image: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?q=80&w=1000',
                description: 'Secure and user-friendly mobile banking application.',
                link: '#'
            },
            {
                id: '3',
                title: 'Brand Redesign',
                category: 'Branding',
                image: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?q=80&w=1000',
                description: 'Complete brand identity redesign for a tech startup.',
                link: '#'
            },
            {
                id: '4',
                title: 'SaaS Dashboard',
                category: 'UI/UX Design',
                image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=1000',
                description: 'Analytics dashboard for a SaaS platform.',
                link: '#'
            }
        ]
    },

    testimonials: {
        title: 'Client Testimonials',
        items: [
            {
                name: 'Sarah Johnson',
                role: 'CEO',
                company: 'TechStart Inc',
                image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=200',
                text: 'Working with Alex was an absolute pleasure. The attention to detail and creativity exceeded our expectations.',
                rating: 5
            },
            {
                name: 'Michael Chen',
                role: 'Product Manager',
                company: 'InnovateCo',
                image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=200',
                text: 'Professional, creative, and always delivers on time. Highly recommended!',
                rating: 5
            },
            {
                name: 'Emily Davis',
                role: 'Marketing Director',
                company: 'GrowthHub',
                image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=200',
                text: 'The best designer we\'ve worked with. Transformed our brand completely.',
                rating: 5
            }
        ]
    },

    contact: {
        title: 'Get In Touch',
        subtitle: 'Let\'s work together',
        email: 'alex@example.com',
        phone: '+1 (555) 123-4567',
        address: 'San Francisco, CA',
        social: [
            { platform: 'LinkedIn', url: 'https://linkedin.com', icon: 'linkedin' },
            { platform: 'Twitter', url: 'https://twitter.com', icon: 'twitter' },
            { platform: 'GitHub', url: 'https://github.com', icon: 'github' },
            { platform: 'Dribbble', url: 'https://dribbble.com', icon: 'dribbble' }
        ]
    }
};
