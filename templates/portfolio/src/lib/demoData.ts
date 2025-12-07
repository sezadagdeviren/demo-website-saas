// Demo data for portfolio template admin panel
// This data is used in demo mode - changes are NOT saved

export interface DemoProject {
    id: string;
    title: string;
    description: string;
    image: string;
    category: string;
    technologies: string[];
    link?: string;
    github?: string;
    createdAt: string;
}

export interface DemoSkill {
    id: string;
    name: string;
    level: number; // 0-100
    category: string;
}

export interface DemoContact {
    name: string;
    email: string;
    message: string;
    createdAt: string;
}

// Mock projects
export const demoProjects: DemoProject[] = [
    {
        id: '1',
        title: 'E-Commerce Platform',
        description: 'A full-featured e-commerce platform built with Next.js and Stripe',
        image: 'https://images.unsplash.com/photo-1557821552-17105176677c?w=800',
        category: 'Web Development',
        technologies: ['Next.js', 'TypeScript', 'Stripe', 'Tailwind CSS'],
        link: 'https://example.com',
        github: 'https://github.com/example/ecommerce',
        createdAt: '2024-01-15',
    },
    {
        id: '2',
        title: 'Task Management App',
        description: 'A modern task management application with real-time updates',
        image: 'https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?w=800',
        category: 'Web Development',
        technologies: ['React', 'Node.js', 'MongoDB', 'Socket.io'],
        link: 'https://example.com/tasks',
        createdAt: '2024-02-20',
    },
    {
        id: '3',
        title: 'Weather Dashboard',
        description: 'Real-time weather information with beautiful visualizations',
        image: 'https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?w=800',
        category: 'Data Visualization',
        technologies: ['Vue.js', 'Chart.js', 'Weather API'],
        link: 'https://example.com/weather',
        createdAt: '2024-03-10',
    },
];

// Mock skills
export const demoSkills: DemoSkill[] = [
    { id: '1', name: 'JavaScript', level: 95, category: 'Programming' },
    { id: '2', name: 'TypeScript', level: 90, category: 'Programming' },
    { id: '3', name: 'React', level: 92, category: 'Frontend' },
    { id: '4', name: 'Next.js', level: 88, category: 'Frontend' },
    { id: '5', name: 'Node.js', level: 85, category: 'Backend' },
    { id: '6', name: 'PostgreSQL', level: 80, category: 'Database' },
    { id: '7', name: 'MongoDB', level: 75, category: 'Database' },
    { id: '8', name: 'Docker', level: 70, category: 'DevOps' },
];

// Mock contact messages
export const demoContacts: DemoContact[] = [
    {
        name: 'John Smith',
        email: 'john@example.com',
        message: 'Hi, I would like to discuss a project opportunity.',
        createdAt: '2024-03-15T10:30:00Z',
    },
    {
        name: 'Sarah Johnson',
        email: 'sarah@example.com',
        message: 'Interested in your web development services.',
        createdAt: '2024-03-14T14:20:00Z',
    },
];

// Demo site settings
export const demoSiteSettings = {
    name: 'John Doe Portfolio',
    title: 'John Doe - Full Stack Developer',
    description: 'Portfolio website showcasing my work and skills',
    email: 'john@example.com',
    phone: '+1 (555) 123-4567',
    location: 'San Francisco, CA',
    socialLinks: {
        github: 'https://github.com/johndoe',
        linkedin: 'https://linkedin.com/in/johndoe',
        twitter: 'https://twitter.com/johndoe',
    },
};

// Helper functions for demo CRUD operations
export class DemoDataService {
    private static projectsCache = [...demoProjects];
    private static skillsCache = [...demoSkills];

    // Projects
    static getProjects(): DemoProject[] {
        return this.projectsCache;
    }

    static getProject(id: string): DemoProject | undefined {
        return this.projectsCache.find(p => p.id === id);
    }

    static addProject(project: Omit<DemoProject, 'id' | 'createdAt'>): DemoProject {
        const newProject: DemoProject = {
            ...project,
            id: Date.now().toString(),
            createdAt: new Date().toISOString(),
        };
        this.projectsCache.push(newProject);
        return newProject;
    }

    static updateProject(id: string, updates: Partial<DemoProject>): DemoProject | null {
        const index = this.projectsCache.findIndex(p => p.id === id);
        if (index === -1) return null;

        this.projectsCache[index] = {
            ...this.projectsCache[index],
            ...updates,
        };
        return this.projectsCache[index];
    }

    static deleteProject(id: string): boolean {
        const index = this.projectsCache.findIndex(p => p.id === id);
        if (index === -1) return false;

        this.projectsCache.splice(index, 1);
        return true;
    }

    // Skills
    static getSkills(): DemoSkill[] {
        return this.skillsCache;
    }

    static addSkill(skill: Omit<DemoSkill, 'id'>): DemoSkill {
        const newSkill: DemoSkill = {
            ...skill,
            id: Date.now().toString(),
        };
        this.skillsCache.push(newSkill);
        return newSkill;
    }

    static deleteSkill(id: string): boolean {
        const index = this.skillsCache.findIndex(s => s.id === id);
        if (index === -1) return false;

        this.skillsCache.splice(index, 1);
        return true;
    }

    // Reset demo data (useful for demo mode)
    static resetData(): void {
        this.projectsCache = [...demoProjects];
        this.skillsCache = [...demoSkills];
    }
}
