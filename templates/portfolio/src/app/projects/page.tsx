'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { motion } from 'framer-motion'

interface Project {
  id: string
  title: string
  category: string
  image: string
  slug: string
  description: string
  client?: string
  date: string
}

const projects: Project[] = [
  {
    id: '1',
    title: 'Modern E-commerce Website',
    category: 'Web Development',
    image: 'https://images.unsplash.com/photo-1523289333742-be1143f6b766?q=80&w=1000',
    slug: 'modern-ecommerce-website',
    description: 'A complete e-commerce solution with custom product pages, shopping cart, and checkout process.',
    client: 'Fashion Retailer',
    date: 'January 2023'
  },
  {
    id: '2',
    title: 'Brand Identity Design',
    category: 'Branding',
    image: 'https://images.unsplash.com/photo-1634942537034-2531766767d1?q=80&w=1000',
    slug: 'brand-identity-design',
    description: 'Comprehensive brand identity including logo, color palette, typography, and brand guidelines.',
    client: 'Tech Startup',
    date: 'March 2023'
  },
  {
    id: '3',
    title: 'Mobile App UI/UX',
    category: 'UI/UX Design',
    image: 'https://images.unsplash.com/photo-1609921212029-bb5a28e60960?q=80&w=1000',
    slug: 'mobile-app-ui-ux',
    description: 'User interface and experience design for a fitness tracking mobile application.',
    client: 'Health & Fitness Company',
    date: 'May 2023'
  },
  {
    id: '4',
    title: 'Corporate Website Redesign',
    category: 'Web Development',
    image: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?q=80&w=1000',
    slug: 'corporate-website-redesign',
    description: 'Complete redesign of a corporate website to improve user experience and conversion rates.',
    client: 'Financial Services Firm',
    date: 'July 2023'
  },
  {
    id: '5',
    title: 'Product Photography',
    category: 'Photography',
    image: 'https://images.unsplash.com/photo-1581235720704-06d3acfcb36f?q=80&w=1000',
    slug: 'product-photography',
    description: 'Professional product photography for an artisanal jewelry collection.',
    client: 'Jewelry Designer',
    date: 'August 2023'
  },
  {
    id: '6',
    title: 'Social Media Campaign',
    category: 'Marketing',
    image: 'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?q=80&w=1000',
    slug: 'social-media-campaign',
    description: 'Strategic social media campaign including content creation and performance analysis.',
    client: 'Food & Beverage Brand',
    date: 'September 2023'
  },
  {
    id: '7',
    title: 'Restaurant Menu Design',
    category: 'Branding',
    image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?q=80&w=1000',
    slug: 'restaurant-menu-design',
    description: 'Menu design and food photography for an upscale restaurant.',
    client: 'Fine Dining Restaurant',
    date: 'October 2023'
  },
  {
    id: '8',
    title: 'Educational Platform',
    category: 'Web Development',
    image: 'https://images.unsplash.com/photo-1501504905252-473c47e087f8?q=80&w=1000',
    slug: 'educational-platform',
    description: 'Online learning platform with course management and student progress tracking.',
    client: 'Educational Institution',
    date: 'November 2023'
  },
  {
    id: '9',
    title: 'Annual Report Design',
    category: 'Branding',
    image: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?q=80&w=1000',
    slug: 'annual-report-design',
    description: 'Design and layout for an annual report with data visualization and infographics.',
    client: 'Non-profit Organization',
    date: 'December 2023'
  }
]

const categories = ['All', 'Web Development', 'UI/UX Design', 'Branding', 'Photography', 'Marketing']

export default function Projects() {
  const [activeCategory, setActiveCategory] = useState('All')
  
  const filteredProjects = activeCategory === 'All' 
    ? projects 
    : projects.filter(project => project.category === activeCategory)
  
  return (
    <div className="pt-24">
      <section className="section">
        <div className="container">
          <h1 className="text-4xl md:text-5xl font-serif font-bold mb-6">My Projects</h1>
          <p className="text-lg text-muted max-w-3xl mb-12">
            Explore my portfolio of design and development projects. Each project represents a unique challenge and solution tailored to meet specific client needs.
          </p>
          
          {/* Filter Buttons */}
          <div className="flex flex-wrap gap-2 mb-12">
            {categories.map(category => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={`px-4 py-2 rounded-full text-sm transition-colors ${
                  activeCategory === category
                    ? 'bg-primary-600 text-white'
                    : 'bg-foreground/5 hover:bg-foreground/10 text-foreground/80'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
          
          {/* Projects Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProjects.map((project, index) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="bg-background rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-shadow"
              >
                <Link href={`/projects/${project.slug}`}>
                  <div className="relative aspect-[4/3]">
                    <Image
                      src={project.image}
                      alt={project.title}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="p-6">
                    <span className="text-xs font-medium text-primary-600 bg-primary-50 px-2 py-1 rounded-full">
                      {project.category}
                    </span>
                    <h3 className="text-xl font-medium mt-3">{project.title}</h3>
                    <p className="text-muted mt-2 line-clamp-2">{project.description}</p>
                    <div className="flex justify-between items-center mt-4 text-sm text-muted">
                      {project.client && <span>Client: {project.client}</span>}
                      <span>{project.date}</span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
          
          {filteredProjects.length === 0 && (
            <div className="text-center py-12">
              <p className="text-lg text-muted">No projects found in this category.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
