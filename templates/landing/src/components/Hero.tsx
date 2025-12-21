'use client'

import { useState } from 'react'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { FiArrowRight, FiPlay } from 'react-icons/fi'
import { useTheme } from '@demo-saas/themes'

const Hero = () => {
  const [showVideo, setShowVideo] = useState(false)
  const { customization } = useTheme()
  const heroImage = customization?.visualContent?.heroBanner || "https://images.unsplash.com/photo-1551434678-e076c223a692?q=80&w=1000"
  const heroVideo = customization?.visualContent?.heroVideo || "https://www.youtube.com/embed/dQw4w9WgXcQ"

  return (
    <section className="relative pt-24 pb-16 md:pt-32 md:pb-24 overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 z-0 opacity-5">
        <div className="absolute inset-0 bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:20px_20px]"></div>
      </div>

      {/* Main Content */}
      <div className="container relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Text Content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <span className="inline-block px-3 py-1 bg-primary-100 text-primary-800 rounded-full text-sm font-medium mb-4">
              New Feature Release
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold leading-tight mb-6">
              Streamline Your <span className="gradient-text">Workflow</span> Like Never Before
            </h1>
            <p className="text-lg text-muted mb-8 max-w-lg">
              Boost your team's productivity with our all-in-one platform. Automate tasks, collaborate seamlessly, and make data-driven decisions.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <a href="#get-started" className="btn-primary flex items-center justify-center">
                Get Started Free
                <FiArrowRight className="ml-2" />
              </a>
              <button
                onClick={() => setShowVideo(true)}
                className="flex items-center justify-center text-primary-600 hover:text-primary-700"
              >
                <span className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center mr-2">
                  <FiPlay className="text-primary-600" />
                </span>
                Watch Demo
              </button>
            </div>

            {/* Metrics */}
            <div className="mt-12 grid grid-cols-3 gap-4">
              <div>
                <p className="text-3xl font-display font-bold">10k+</p>
                <p className="text-sm text-muted">Active Users</p>
              </div>
              <div>
                <p className="text-3xl font-display font-bold">98%</p>
                <p className="text-sm text-muted">Satisfaction</p>
              </div>
              <div>
                <p className="text-3xl font-display font-bold">40%</p>
                <p className="text-sm text-muted">Time Saved</p>
              </div>
            </div>
          </motion.div>

          {/* Image/Video */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative"
          >
            <div className="relative aspect-[4/3] rounded-xl overflow-hidden shadow-2xl">
              {showVideo ? (
                <iframe
                  src={`${heroVideo}${heroVideo.includes('?') ? '&' : '?'}autoplay=1`}
                  title="Product Demo"
                  className="absolute inset-0 w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                ></iframe>
              ) : (
                <Image
                  src={heroImage}
                  alt="Product Dashboard"
                  fill
                  className="object-cover"
                  priority
                />
              )}
            </div>

            {/* Floating elements */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="absolute -bottom-6 -left-6 bg-background shadow-lg rounded-lg px-4 py-3"
            >
              <div className="flex items-center">
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center mr-3">
                  <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <p className="font-medium">Task Completed</p>
                  <p className="text-xs text-muted">Project milestone reached</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.8 }}
              className="absolute -top-6 -right-6 bg-background shadow-lg rounded-lg px-4 py-3"
            >
              <div className="flex items-center">
                <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center mr-3">
                  <svg className="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                </div>
                <div>
                  <p className="font-medium">Productivity +25%</p>
                  <p className="text-xs text-muted">This week's improvement</p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* Trusted By */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1 }}
          className="mt-16 md:mt-24"
        >
          <p className="text-center text-muted mb-6">Trusted by leading companies worldwide</p>
          <div className="flex flex-wrap justify-center items-center gap-8 md:gap-12">
            {['Google', 'Microsoft', 'Airbnb', 'Spotify', 'Slack'].map((company) => (
              <div key={company} className="text-xl font-display font-bold text-foreground/40">
                {company}
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  )
}

export default Hero
