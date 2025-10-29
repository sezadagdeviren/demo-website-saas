/**
 * Theme configuration interface
 */
export interface ThemeConfig {
  colors: {
    primary: string;
    secondary: string;
    background: string;
    text: string;
    accent?: string;
    success?: string;
    warning?: string;
    error?: string;
  };
  fonts: {
    heading: string;
    body: string;
  };
  spacing?: {
    unit: number;
    scale: number[];
  };
  borderRadius?: {
    small: string;
    medium: string;
    large: string;
  };
  shadows?: {
    small: string;
    medium: string;
    large: string;
  };
}

/**
 * Template type
 */
export enum TemplateType {
  ECOMMERCE = 'ecommerce',
  PORTFOLIO = 'portfolio',
  BLOG = 'blog',
  LANDING = 'landing',
}

/**
 * Template metadata
 */
export interface TemplateMetadata {
  id: string;
  name: string;
  description: string;
  type: TemplateType;
  thumbnailUrl: string;
  features: string[];
  demoUrl?: string;
}

/**
 * Page section type
 */
export enum SectionType {
  HERO = 'hero',
  FEATURES = 'features',
  TESTIMONIALS = 'testimonials',
  PRICING = 'pricing',
  CONTACT = 'contact',
  GALLERY = 'gallery',
  TEAM = 'team',
  FAQ = 'faq',
  CALL_TO_ACTION = 'call_to_action',
  TEXT = 'text',
  PRODUCTS = 'products',
  PRODUCT_DETAIL = 'product_detail',
  BLOG_POSTS = 'blog_posts',
  BLOG_POST = 'blog_post',
  PORTFOLIO_PROJECTS = 'portfolio_projects',
  PORTFOLIO_PROJECT = 'portfolio_project',
}

/**
 * Base section interface
 */
export interface BaseSection {
  id: string;
  type: SectionType;
  title?: string;
  subtitle?: string;
  backgroundColor?: string;
  textColor?: string;
  paddingTop?: string;
  paddingBottom?: string;
}

/**
 * Hero section interface
 */
export interface HeroSection extends BaseSection {
  type: SectionType.HERO;
  heading: string;
  subheading?: string;
  backgroundImage?: string;
  buttonText?: string;
  buttonLink?: string;
  secondaryButtonText?: string;
  secondaryButtonLink?: string;
  alignment?: 'left' | 'center' | 'right';
}

/**
 * Features section interface
 */
export interface FeaturesSection extends BaseSection {
  type: SectionType.FEATURES;
  features: Array<{
    title: string;
    description: string;
    icon?: string;
    image?: string;
  }>;
  columns?: 2 | 3 | 4;
  layout?: 'grid' | 'list';
}

/**
 * Page template interface
 */
export interface PageTemplate {
  id: string;
  name: string;
  sections: BaseSection[];
}

/**
 * Site configuration interface
 */
export interface SiteConfig {
  name: string;
  logo?: string;
  favicon?: string;
  themeConfig: ThemeConfig;
  navigation: Array<{
    label: string;
    path: string;
    children?: Array<{
      label: string;
      path: string;
    }>;
  }>;
  footer: {
    text?: string;
    links?: Array<{
      label: string;
      path: string;
    }>;
    socialLinks?: Array<{
      platform: string;
      url: string;
    }>;
  };
}
