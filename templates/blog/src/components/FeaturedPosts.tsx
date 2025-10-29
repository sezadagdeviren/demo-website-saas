'use client'

import Image from 'next/image'
import Link from 'next/link'
import { format } from 'date-fns'
import { motion } from 'framer-motion'

interface Post {
  id: string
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

const featuredPosts: Post[] = [
  {
    id: '1',
    title: 'The Future of Web Development: Trends to Watch in 2025',
    excerpt: 'Explore the emerging technologies and methodologies that will shape the future of web development in the coming years.',
    slug: 'future-web-development-trends-2025',
    coverImage: 'https://images.unsplash.com/photo-1581276879432-15e50529f34b?q=80&w=1000',
    date: '2025-10-15',
    author: {
      name: 'Sarah Johnson',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=1000'
    },
    category: 'Technology'
  },
  {
    id: '2',
    title: 'Sustainable Living: Small Changes with Big Impact',
    excerpt: 'Discover simple yet effective ways to adopt a more sustainable lifestyle without drastically changing your daily routine.',
    slug: 'sustainable-living-small-changes-big-impact',
    coverImage: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?q=80&w=1000',
    date: '2025-10-10',
    author: {
      name: 'Michael Chen',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=1000'
    },
    category: 'Lifestyle'
  },
  {
    id: '3',
    title: 'The Science of Productivity: How to Get More Done',
    excerpt: 'Learn evidence-based strategies to enhance your productivity and achieve more in less time with reduced stress.',
    slug: 'science-of-productivity-how-to-get-more-done',
    coverImage: 'https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?q=80&w=1000',
    date: '2025-10-05',
    author: {
      name: 'Emma Rodriguez',
      avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?q=80&w=1000'
    },
    category: 'Health'
  }
]

const FeaturedPosts = () => {
  return (
    <section className="section">
      <div className="container">
        <h2 className="section-title">Featured Articles</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {featuredPosts.map((post, index) => (
            <motion.div
              key={post.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="bg-background rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-shadow"
            >
              <Link href={`/articles/${post.slug}`}>
                <div className="relative aspect-[16/9]">
                  <Image
                    src={post.coverImage}
                    alt={post.title}
                    fill
                    className="object-cover"
                  />
                  <div className="absolute top-4 left-4">
                    <span className="px-3 py-1 bg-primary-500 text-white text-xs font-medium rounded-full">
                      {post.category}
                    </span>
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-serif font-bold mb-3 hover:text-primary-600 transition-colors">
                    {post.title}
                  </h3>
                  <p className="text-muted mb-4 line-clamp-2">{post.excerpt}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="relative w-8 h-8 rounded-full overflow-hidden mr-3">
                        <Image
                          src={post.author.avatar}
                          alt={post.author.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <span className="text-sm font-medium">{post.author.name}</span>
                    </div>
                    <span className="text-sm text-muted">
                      {format(new Date(post.date), 'MMM d, yyyy')}
                    </span>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
        
        <div className="mt-12 text-center">
          <Link href="/articles" className="btn-outline">
            View All Articles
          </Link>
        </div>
      </div>
    </section>
  )
}

export default FeaturedPosts
