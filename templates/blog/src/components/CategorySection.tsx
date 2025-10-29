'use client'

import Link from 'next/link'
import { FiMonitor, FiHeart, FiActivity, FiGlobe, FiBriefcase, FiCamera, FiBook } from 'react-icons/fi'
import { motion } from 'framer-motion'

interface Category {
  name: string
  slug: string
  description: string
  count: number
  icon: React.ReactNode
}

const categories: Category[] = [
  {
    name: 'Technology',
    slug: 'technology',
    description: 'Latest tech news, reviews, and insights',
    count: 24,
    icon: <FiMonitor size={24} />
  },
  {
    name: 'Lifestyle',
    slug: 'lifestyle',
    description: 'Tips for better living and personal growth',
    count: 18,
    icon: <FiHeart size={24} />
  },
  {
    name: 'Health',
    slug: 'health',
    description: 'Wellness, fitness, and nutrition advice',
    count: 15,
    icon: <FiActivity size={24} />
  },
  {
    name: 'Travel',
    slug: 'travel',
    description: 'Destinations, guides, and travel stories',
    count: 12,
    icon: <FiGlobe size={24} />
  },
  {
    name: 'Business',
    slug: 'business',
    description: 'Entrepreneurship and career development',
    count: 10,
    icon: <FiBriefcase size={24} />
  },
  {
    name: 'Photography',
    slug: 'photography',
    description: 'Tips, techniques, and inspiration',
    count: 8,
    icon: <FiCamera size={24} />
  },
  {
    name: 'Education',
    slug: 'education',
    description: 'Learning resources and educational content',
    count: 6,
    icon: <FiBook size={24} />
  }
]

const CategorySection = () => {
  return (
    <section className="section bg-foreground/5">
      <div className="container">
        <h2 className="section-title">Explore Categories</h2>
        <p className="text-center text-muted max-w-2xl mx-auto mb-12">
          Discover articles across a variety of topics, from technology and lifestyle to health and business.
        </p>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {categories.map((category, index) => (
            <motion.div
              key={category.slug}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <Link 
                href={`/categories/${category.slug}`}
                className="block bg-background rounded-lg p-6 shadow-md hover:shadow-lg transition-shadow"
              >
                <div className="w-12 h-12 bg-primary-100 text-primary-600 rounded-lg flex items-center justify-center mb-4">
                  {category.icon}
                </div>
                <h3 className="text-xl font-medium mb-2">{category.name}</h3>
                <p className="text-muted mb-4">{category.description}</p>
                <div className="text-sm text-primary-600 font-medium">
                  {category.count} articles
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default CategorySection
