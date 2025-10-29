import { TemplateMetadata, TemplateType } from '../types';

// E-commerce template
export const ecommerceTemplate: TemplateMetadata = {
  id: 'ecommerce',
  name: 'E-commerce Store',
  description: 'A complete online store with product listings, cart, and checkout.',
  type: TemplateType.ECOMMERCE,
  thumbnailUrl: 'https://example.com/thumbnails/ecommerce.jpg',
  features: [
    'Product catalog',
    'Shopping cart',
    'Checkout flow',
    'Payment integration',
    'Order management',
    'Product search',
    'Product categories',
    'Product reviews',
  ],
  demoUrl: 'https://demo.example.com/ecommerce',
};

// Portfolio template
export const portfolioTemplate: TemplateMetadata = {
  id: 'portfolio',
  name: 'Portfolio',
  description: 'Showcase your work with this professional portfolio template.',
  type: TemplateType.PORTFOLIO,
  thumbnailUrl: 'https://example.com/thumbnails/portfolio.jpg',
  features: [
    'Project gallery',
    'About section',
    'Skills showcase',
    'Contact form',
    'Testimonials',
    'Resume/CV',
    'Service offerings',
    'Client logos',
  ],
  demoUrl: 'https://demo.example.com/portfolio',
};

// Blog template
export const blogTemplate: TemplateMetadata = {
  id: 'blog',
  name: 'Blog',
  description: 'Share your thoughts with a clean and modern blog template.',
  type: TemplateType.BLOG,
  thumbnailUrl: 'https://example.com/thumbnails/blog.jpg',
  features: [
    'Article layout',
    'Categories',
    'Tags',
    'Author profiles',
    'Comments',
    'Search functionality',
    'Related posts',
    'Newsletter signup',
  ],
  demoUrl: 'https://demo.example.com/blog',
};

// Landing page template
export const landingTemplate: TemplateMetadata = {
  id: 'landing',
  name: 'Landing Page',
  description: 'Convert visitors with this high-converting landing page template.',
  type: TemplateType.LANDING,
  thumbnailUrl: 'https://example.com/thumbnails/landing.jpg',
  features: [
    'Hero section',
    'Feature highlights',
    'Testimonials',
    'Call to action',
    'Pricing tables',
    'FAQ section',
    'Contact form',
    'Newsletter signup',
  ],
  demoUrl: 'https://demo.example.com/landing',
};

// Export all templates
export const templates: TemplateMetadata[] = [
  ecommerceTemplate,
  portfolioTemplate,
  blogTemplate,
  landingTemplate,
];

// Function to get template by ID
export function getTemplateById(id: string): TemplateMetadata | undefined {
  return templates.find(template => template.id === id);
}

// Function to get templates by type
export function getTemplatesByType(type: TemplateType): TemplateMetadata[] {
  return templates.filter(template => template.type === type);
}
