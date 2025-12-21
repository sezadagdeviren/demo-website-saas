'use client'

import Image from 'next/image'
import Link from 'next/link'
import { format } from 'date-fns'
import { motion } from 'framer-motion'

interface HeroPost {
  title: string
  excerpt: string
  slug: string
  coverImage: string
  date: string
  author: {
    name: string
    avatar: string
  }
  category: string
}

import { useTheme } from '@demo-saas/themes'

const heroPost: HeroPost = {
  title: 'The Evolution of Artificial Intelligence: From Science Fiction to Reality',
  excerpt: 'Artificial Intelligence has evolved from a concept in science fiction to a technology that impacts our daily lives. This article explores the journey of AI, its current applications, and what the future might hold.',
  slug: 'evolution-artificial-intelligence-science-fiction-reality',
  coverImage: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?q=80&w=1000',
  date: '2025-10-18',
  author: {
    name: 'David Wilson',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=1000'
  },
  category: 'Technology'
}

const Hero = () => {
  const { customization } = useTheme();
  const heroImage = customization?.visualContent?.heroBanner || heroPost.coverImage;

  return (
    <section className="pt-24 pb-12">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center"
        >
          {/* Image */}
          <div className="relative aspect-[4/3] lg:aspect-auto lg:h-[500px] rounded-xl overflow-hidden">
            <Image
              src={heroImage}
              alt={heroPost.title}
              fill
              className="object-cover"
              priority
            />
            <div className="absolute top-4 left-4">
              <span className="px-3 py-1 bg-primary-500 text-white text-sm font-medium rounded-full">
                {heroPost.category}
              </span>
            </div>
          </div>

          {/* Content */}
          <div className="lg:pl-8">
            <span className="text-sm text-muted">
              {format(new Date(heroPost.date), 'MMMM d, yyyy')}
            </span>
            <h1 className="text-3xl md:text-4xl font-serif font-bold mt-2 mb-4">
              {heroPost.title}
            </h1>
            <p className="text-lg text-muted mb-6">
              {heroPost.excerpt}
            </p>
            <div className="flex items-center mb-6">
              <div className="relative w-10 h-10 rounded-full overflow-hidden mr-3">
                <Image
                  src={heroPost.author.avatar}
                  alt={heroPost.author.name}
                  fill
                  className="object-cover"
                />
              </div>
              <span className="font-medium">{heroPost.author.name}</span>
            </div>
            <Link href={`/articles/${heroPost.slug}`} className="btn-primary">
              Read Article
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

export default Hero
