'use client'

import Image from 'next/image'
import { useState } from 'react'
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi'
import { motion } from 'framer-motion'

interface Testimonial {
  id: number
  content: string
  author: {
    name: string
    role: string
    company: string
    avatar: string
  }
}

const testimonials: Testimonial[] = [
  {
    id: 1,
    content: "ProductX has completely transformed our team's workflow. The automation features alone have saved us countless hours each week, allowing us to focus on strategic initiatives rather than repetitive tasks.",
    author: {
      name: "Sarah Johnson",
      role: "CTO",
      company: "TechCorp",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=1000"
    }
  },
  {
    id: 2,
    content: "The analytics capabilities are exceptional. We're now able to make data-driven decisions with confidence, and the customizable dashboards ensure everyone gets the insights they need without information overload.",
    author: {
      name: "Michael Chen",
      role: "Head of Operations",
      company: "InnovateCo",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=1000"
    }
  },
  {
    id: 3,
    content: "Implementing ProductX was surprisingly easy, and the ROI was almost immediate. Our team collaboration has improved dramatically, and we've seen a measurable increase in project completion rates.",
    author: {
      name: "Emily Rodriguez",
      role: "Project Manager",
      company: "GlobalSolutions",
      avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?q=80&w=1000"
    }
  }
]

const Testimonials = () => {
  const [activeIndex, setActiveIndex] = useState(0)
  
  const nextTestimonial = () => {
    setActiveIndex((prevIndex) => (prevIndex + 1) % testimonials.length)
  }
  
  const prevTestimonial = () => {
    setActiveIndex((prevIndex) => (prevIndex - 1 + testimonials.length) % testimonials.length)
  }
  
  return (
    <section id="testimonials" className="section bg-foreground/5">
      <div className="container">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <span className="inline-block px-3 py-1 bg-primary-100 text-primary-800 rounded-full text-sm font-medium mb-4">
              Testimonials
            </span>
            <h2 className="section-title">What Our Customers Say</h2>
            <p className="text-lg text-muted">
              Don't just take our word for it. Here's what industry leaders have to say about our platform.
            </p>
          </motion.div>
        </div>
        
        <div className="max-w-4xl mx-auto">
          <motion.div
            key={testimonials[activeIndex].id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-background rounded-lg p-8 shadow-md"
          >
            <div className="flex flex-col items-center text-center">
              <div className="relative w-20 h-20 rounded-full overflow-hidden mb-6">
                <Image
                  src={testimonials[activeIndex].author.avatar}
                  alt={testimonials[activeIndex].author.name}
                  fill
                  className="object-cover"
                />
              </div>
              <p className="text-lg italic mb-6">"{testimonials[activeIndex].content}"</p>
              <div>
                <p className="font-display font-bold">{testimonials[activeIndex].author.name}</p>
                <p className="text-sm text-muted">
                  {testimonials[activeIndex].author.role}, {testimonials[activeIndex].author.company}
                </p>
              </div>
            </div>
          </motion.div>
          
          <div className="flex justify-center mt-8 space-x-4">
            <button
              onClick={prevTestimonial}
              className="p-2 rounded-full bg-background shadow-md hover:bg-primary-50 transition-colors"
              aria-label="Previous testimonial"
            >
              <FiChevronLeft size={20} />
            </button>
            <div className="flex space-x-2">
              {testimonials.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setActiveIndex(index)}
                  className={`w-3 h-3 rounded-full ${
                    index === activeIndex ? 'bg-primary-600' : 'bg-foreground/20'
                  }`}
                  aria-label={`Go to testimonial ${index + 1}`}
                />
              ))}
            </div>
            <button
              onClick={nextTestimonial}
              className="p-2 rounded-full bg-background shadow-md hover:bg-primary-50 transition-colors"
              aria-label="Next testimonial"
            >
              <FiChevronRight size={20} />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Testimonials
