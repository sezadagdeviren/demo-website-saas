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
  readingTime: string
}

const latestPosts: Post[] = [
  {
    id: '4',
    title: 'Mindfulness Meditation: A Beginner's Guide',
    excerpt: 'Learn the basics of mindfulness meditation and how to incorporate it into your daily routine for improved mental well-being.',
    slug: 'mindfulness-meditation-beginners-guide',
    coverImage: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?q=80&w=1000',
    date: '2025-10-01',
    author: {
      name: 'Emma Rodriguez',
      avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?q=80&w=1000'
    },
    category: 'Health',
    readingTime: '5 min read'
  },
  {
    id: '5',
    title: 'Remote Work Revolution: Adapting to the New Normal',
    excerpt: 'Explore how remote work is changing the workplace landscape and strategies for success in a distributed team environment.',
    slug: 'remote-work-revolution-adapting-new-normal',
    coverImage: 'https://images.unsplash.com/photo-1593642634315-48f5414c3ad9?q=80&w=1000',
    date: '2025-09-28',
    author: {
      name: 'David Wilson',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=1000'
    },
    category: 'Business',
    readingTime: '8 min read'
  },
  {
    id: '6',
    title: 'Hidden Gems: Unexplored Travel Destinations for 2025',
    excerpt: 'Discover off-the-beaten-path travel destinations that offer unique experiences away from the typical tourist crowds.',
    slug: 'hidden-gems-unexplored-travel-destinations-2025',
    coverImage: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?q=80&w=1000',
    date: '2025-09-25',
    author: {
      name: 'Michael Chen',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=1000'
    },
    category: 'Travel',
    readingTime: '6 min read'
  },
  {
    id: '7',
    title: 'The Psychology of Color in Marketing',
    excerpt: 'Understand how different colors influence consumer perception and how to use color psychology in your marketing strategy.',
    slug: 'psychology-color-marketing',
    coverImage: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=1000',
    date: '2025-09-22',
    author: {
      name: 'Sarah Johnson',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=1000'
    },
    category: 'Business',
    readingTime: '7 min read'
  },
  {
    id: '8',
    title: 'Sustainable Fashion: Ethical Choices for Your Wardrobe',
    excerpt: 'Learn about sustainable fashion practices and how to make more environmentally conscious clothing choices.',
    slug: 'sustainable-fashion-ethical-choices-wardrobe',
    coverImage: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=1000',
    date: '2025-09-20',
    author: {
      name: 'Emma Rodriguez',
      avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?q=80&w=1000'
    },
    category: 'Lifestyle',
    readingTime: '5 min read'
  },
  {
    id: '9',
    title: 'Cybersecurity Essentials for Small Businesses',
    excerpt: 'Practical cybersecurity tips and strategies to protect your small business from common digital threats.',
    slug: 'cybersecurity-essentials-small-businesses',
    coverImage: 'https://images.unsplash.com/photo-1510511459019-5dda7724fd87?q=80&w=1000',
    date: '2025-09-18',
    author: {
      name: 'David Wilson',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=1000'
    },
    category: 'Technology',
    readingTime: '9 min read'
  }
]

const LatestPosts = () => {
  return (
    <section className="section">
      <div className="container">
        <h2 className="section-title">Latest Articles</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {latestPosts.map((post, index) => (
            <motion.article
              key={post.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="flex flex-col h-full"
            >
              <Link href={`/articles/${post.slug}`} className="group">
                <div className="relative aspect-[16/9] rounded-lg overflow-hidden mb-4">
                  <Image
                    src={post.coverImage}
                    alt={post.title}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute top-4 left-4">
                    <span className="px-3 py-1 bg-primary-500 text-white text-xs font-medium rounded-full">
                      {post.category}
                    </span>
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between text-sm text-muted mb-2">
                    <span>{format(new Date(post.date), 'MMM d, yyyy')}</span>
                    <span>{post.readingTime}</span>
                  </div>
                  <h3 className="text-xl font-serif font-bold mb-2 group-hover:text-primary-600 transition-colors">
                    {post.title}
                  </h3>
                  <p className="text-muted line-clamp-2 mb-4">{post.excerpt}</p>
                  <div className="flex items-center mt-auto">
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
                </div>
              </Link>
            </motion.article>
          ))}
        </div>
        
        <div className="mt-12 text-center">
          <Link href="/articles" className="btn-primary">
            View All Articles
          </Link>
        </div>
      </div>
    </section>
  )
}

export default LatestPosts
