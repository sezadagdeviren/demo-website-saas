'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { FiArrowLeft, FiCalendar, FiUser, FiTag } from 'react-icons/fi'

interface Project {
  id: string
  title: string
  category: string
  image: string
  slug: string
  description: string
  client?: string
  date: string
  content?: string
  gallery?: string[]
  technologies?: string[]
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
    date: 'January 2023',
    content: `
      <p>This project involved designing and developing a modern e-commerce website for a fashion retailer. The client needed a platform that would showcase their products effectively while providing a seamless shopping experience for their customers.</p>
      
      <h3>The Challenge</h3>
      <p>The main challenges included creating a responsive design that would work well on all devices, implementing a secure checkout process, and ensuring fast loading times despite high-quality product images.</p>
      
      <h3>The Solution</h3>
      <p>I developed a custom e-commerce solution using React for the frontend and Node.js for the backend. The website features a clean, minimalist design that puts the focus on the products, with smooth animations and transitions to enhance the user experience.</p>
      
      <p>Key features include:</p>
      <ul>
        <li>Responsive product grid with filtering and sorting options</li>
        <li>Product quick view and detailed product pages</li>
        <li>Wishlist functionality</li>
        <li>Shopping cart with real-time updates</li>
        <li>Secure checkout process with multiple payment options</li>
        <li>User accounts with order history</li>
        <li>Admin dashboard for managing products, orders, and customers</li>
      </ul>
      
      <h3>The Result</h3>
      <p>The new website led to a 35% increase in online sales within the first three months, with a 25% reduction in cart abandonment rate. The client also reported positive feedback from customers regarding the improved shopping experience.</p>
    `,
    gallery: [
      'https://images.unsplash.com/photo-1491897554428-130a60dd4757?q=80&w=1000',
      'https://images.unsplash.com/photo-1600721391776-b5cd0e0048f9?q=80&w=1000',
      'https://images.unsplash.com/photo-1601924582970-9238bcb495d9?q=80&w=1000',
      'https://images.unsplash.com/photo-1573855619003-97b4799dcd8b?q=80&w=1000'
    ],
    technologies: ['React', 'Node.js', 'Express', 'MongoDB', 'Stripe', 'AWS S3', 'Redux', 'Styled Components']
  },
  {
    id: '2',
    title: 'Brand Identity Design',
    category: 'Branding',
    image: 'https://images.unsplash.com/photo-1634942537034-2531766767d1?q=80&w=1000',
    slug: 'brand-identity-design',
    description: 'Comprehensive brand identity including logo, color palette, typography, and brand guidelines.',
    client: 'Tech Startup',
    date: 'March 2023',
    content: `
      <p>This project involved creating a complete brand identity for a tech startup that specializes in AI-powered productivity tools. The client needed a modern, professional brand identity that would resonate with their target audience of young professionals and tech-savvy businesses.</p>
      
      <h3>The Challenge</h3>
      <p>The main challenge was to create a brand identity that conveyed innovation and cutting-edge technology while still feeling approachable and trustworthy. The brand needed to stand out in a crowded market and be flexible enough to work across various digital and print applications.</p>
      
      <h3>The Solution</h3>
      <p>After conducting thorough research on the industry, competitors, and target audience, I developed a comprehensive brand identity that included:</p>
      
      <ul>
        <li>A modern, geometric logo that symbolizes connectivity and efficiency</li>
        <li>A vibrant yet professional color palette with a distinctive primary blue</li>
        <li>Clean, contemporary typography with a custom wordmark</li>
        <li>A flexible icon system for product features</li>
        <li>Brand guidelines documenting proper usage across all applications</li>
        <li>Stationery design including business cards, letterhead, and envelopes</li>
        <li>Social media templates and digital assets</li>
      </ul>
      
      <h3>The Result</h3>
      <p>The new brand identity was well-received by the client and their stakeholders. It has helped them establish a strong presence in the market and differentiate themselves from competitors. The brand has been successfully implemented across their website, marketing materials, product interface, and social media channels.</p>
    `,
    gallery: [
      'https://images.unsplash.com/photo-1634942537034-2531766767d1?q=80&w=1000',
      'https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?q=80&w=1000',
      'https://images.unsplash.com/photo-1626785774573-4b799315345d?q=80&w=1000',
      'https://images.unsplash.com/photo-1611244806964-91d204d4a3a5?q=80&w=1000'
    ],
    technologies: ['Adobe Illustrator', 'Adobe Photoshop', 'Adobe InDesign', 'Figma']
  }
]

export default function ProjectDetail({ params }: { params: { slug: string } }) {
  const [project, setProject] = useState<Project | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  
  useEffect(() => {
    // Simulate API call to fetch project details
    const fetchProject = async () => {
      setIsLoading(true)
      try {
        // In a real application, this would be an API call
        await new Promise(resolve => setTimeout(resolve, 500))
        const foundProject = projects.find(p => p.slug === params.slug)
        
        if (foundProject) {
          setProject(foundProject)
        }
      } finally {
        setIsLoading(false)
      }
    }
    
    fetchProject()
  }, [params.slug])
  
  if (isLoading) {
    return (
      <div className="pt-24 pb-12">
        <div className="container">
          <div className="animate-pulse">
            <div className="h-12 bg-foreground/10 rounded w-3/4 mb-6"></div>
            <div className="h-80 bg-foreground/10 rounded mb-8"></div>
            <div className="space-y-4">
              <div className="h-4 bg-foreground/10 rounded w-full"></div>
              <div className="h-4 bg-foreground/10 rounded w-full"></div>
              <div className="h-4 bg-foreground/10 rounded w-3/4"></div>
            </div>
          </div>
        </div>
      </div>
    )
  }
  
  if (!project) {
    return notFound()
  }
  
  return (
    <div className="pt-24 pb-12">
      <div className="container">
        {/* Back Button */}
        <Link href="/projects" className="inline-flex items-center text-primary-600 hover:text-primary-700 mb-8">
          <FiArrowLeft className="mr-2" />
          Back to Projects
        </Link>
        
        {/* Project Header */}
        <h1 className="text-3xl md:text-4xl font-serif font-bold mb-6">{project.title}</h1>
        
        <div className="flex flex-wrap gap-4 mb-8">
          <div className="flex items-center text-muted">
            <FiTag className="mr-2" />
            <span>{project.category}</span>
          </div>
          
          {project.client && (
            <div className="flex items-center text-muted">
              <FiUser className="mr-2" />
              <span>Client: {project.client}</span>
            </div>
          )}
          
          <div className="flex items-center text-muted">
            <FiCalendar className="mr-2" />
            <span>{project.date}</span>
          </div>
        </div>
        
        {/* Featured Image */}
        <div className="relative aspect-[21/9] rounded-lg overflow-hidden mb-12">
          <Image
            src={project.image}
            alt={project.title}
            fill
            className="object-cover"
            priority
          />
        </div>
        
        {/* Project Description */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 mb-12">
          <div className="lg:col-span-2">
            <h2 className="text-2xl font-medium mb-4">Project Overview</h2>
            <p className="text-lg mb-6">{project.description}</p>
            
            {project.content && (
              <div 
                className="prose prose-lg max-w-none"
                dangerouslySetInnerHTML={{ __html: project.content }}
              />
            )}
          </div>
          
          <div>
            <div className="bg-foreground/5 rounded-lg p-6">
              <h3 className="text-xl font-medium mb-4">Project Details</h3>
              
              {project.technologies && (
                <>
                  <h4 className="font-medium mb-2">Technologies</h4>
                  <div className="flex flex-wrap gap-2 mb-6">
                    {project.technologies.map((tech, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-background rounded-full text-xs font-medium shadow-sm"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </>
              )}
              
              <h4 className="font-medium mb-2">Category</h4>
              <p className="text-muted mb-4">{project.category}</p>
              
              {project.client && (
                <>
                  <h4 className="font-medium mb-2">Client</h4>
                  <p className="text-muted mb-4">{project.client}</p>
                </>
              )}
              
              <h4 className="font-medium mb-2">Date</h4>
              <p className="text-muted">{project.date}</p>
            </div>
          </div>
        </div>
        
        {/* Project Gallery */}
        {project.gallery && (
          <div className="mb-12">
            <h2 className="text-2xl font-medium mb-6">Project Gallery</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {project.gallery.map((image, index) => (
                <div key={index} className="relative aspect-[4/3] rounded-lg overflow-hidden">
                  <Image
                    src={image}
                    alt={`${project.title} - Gallery Image ${index + 1}`}
                    fill
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
        )}
        
        {/* Next/Prev Projects */}
        <div className="border-t border-foreground/10 pt-8 mt-12">
          <div className="flex flex-col sm:flex-row justify-between">
            <Link href="/projects" className="btn-outline mb-4 sm:mb-0">
              View All Projects
            </Link>
            <Link href="/contact" className="btn-primary">
              Discuss a Project
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
