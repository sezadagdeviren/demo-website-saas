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
}

const projects: Project[] = [
  {
    id: '1',
    title: 'Modern E-commerce Website',
    category: 'Web Development',
    image: 'https://images.unsplash.com/photo-1523289333742-be1143f6b766?q=80&w=1000',
    slug: 'modern-ecommerce-website'
  },
  {
    id: '2',
    title: 'Brand Identity Design',
    category: 'Branding',
    image: 'https://images.unsplash.com/photo-1634942537034-2531766767d1?q=80&w=1000',
    slug: 'brand-identity-design'
  },
  {
    id: '3',
    title: 'Mobile App UI/UX',
    category: 'UI/UX Design',
    image: 'https://images.unsplash.com/photo-1609921212029-bb5a28e60960?q=80&w=1000',
    slug: 'mobile-app-ui-ux'
  },
  {
    id: '4',
    title: 'Corporate Website Redesign',
    category: 'Web Development',
    image: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?q=80&w=1000',
    slug: 'corporate-website-redesign'
  },
  {
    id: '5',
    title: 'Product Photography',
    category: 'Photography',
    image: 'https://images.unsplash.com/photo-1581235720704-06d3acfcb36f?q=80&w=1000',
    slug: 'product-photography'
  },
  {
    id: '6',
    title: 'Social Media Campaign',
    category: 'Marketing',
    image: 'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?q=80&w=1000',
    slug: 'social-media-campaign'
  }
]

const categories = ['All', 'Web Development', 'UI/UX Design', 'Branding', 'Photography', 'Marketing']

const ProjectsGrid = () => {
  const [activeCategory, setActiveCategory] = useState('All')
  
  const filteredProjects = activeCategory === 'All' 
    ? projects 
    : projects.filter(project => project.category === activeCategory)
  
  return (
    <section id="projects" className="section">
      <div className="container">
        <h2 className="section-title text-center">My Projects</h2>
        
        {/* Filter Buttons */}
        <div className="flex flex-wrap justify-center gap-2 mb-12">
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
            >
              <Link href={`/projects/${project.slug}`} className="portfolio-item block">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image
                    src={project.image}
                    alt={project.title}
                    fill
                    className="object-cover transition-transform duration-500 hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300 flex items-end">
                    <div className="p-6">
                      <h3 className="text-white text-xl font-medium">{project.title}</h3>
                      <p className="text-white/80 mt-2">{project.category}</p>
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
        
        {/* Show More Button */}
        <div className="mt-12 text-center">
          <Link href="/projects" className="btn-outline">
            View All Projects
          </Link>
        </div>
      </div>
    </section>
  )
}

export default ProjectsGrid
