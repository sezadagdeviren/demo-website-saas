'use client'

import { FiMonitor, FiLayout, FiPenTool, FiCode, FiCamera, FiMessageCircle } from 'react-icons/fi'
import { motion } from 'framer-motion'

interface Service {
  id: string
  title: string
  description: string
  icon: React.ReactNode
}

const services: Service[] = [
  {
    id: 'web-design',
    title: 'Web Design',
    description: 'Custom website design focused on aesthetics, usability, and conversion optimization.',
    icon: <FiMonitor size={24} />
  },
  {
    id: 'ui-ux-design',
    title: 'UI/UX Design',
    description: 'User-centered design process creating intuitive and engaging digital experiences.',
    icon: <FiLayout size={24} />
  },
  {
    id: 'branding',
    title: 'Branding',
    description: 'Comprehensive brand identity development including logos, style guides, and visual elements.',
    icon: <FiPenTool size={24} />
  },
  {
    id: 'development',
    title: 'Development',
    description: 'Front-end and back-end development using modern frameworks and technologies.',
    icon: <FiCode size={24} />
  },
  {
    id: 'photography',
    title: 'Photography',
    description: 'Professional product and lifestyle photography for your brand and marketing materials.',
    icon: <FiCamera size={24} />
  },
  {
    id: 'consultation',
    title: 'Consultation',
    description: 'Expert advice on design, development, and digital strategy for your business.',
    icon: <FiMessageCircle size={24} />
  }
]

const Services = () => {
  return (
    <section id="services" className="section bg-foreground/5">
      <div className="container">
        <h2 className="section-title text-center">My Services</h2>
        <p className="text-center text-muted max-w-2xl mx-auto mb-12">
          I offer a wide range of creative services to help businesses establish their presence and stand out in the digital landscape.
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service, index) => (
            <motion.div
              key={service.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="bg-background rounded-lg p-6 shadow-md hover:shadow-lg transition-shadow"
            >
              <div className="w-12 h-12 bg-primary-100 text-primary-600 rounded-lg flex items-center justify-center mb-4">
                {service.icon}
              </div>
              <h3 className="text-xl font-medium mb-3">{service.title}</h3>
              <p className="text-muted">{service.description}</p>
            </motion.div>
          ))}
        </div>
        
        <div className="mt-12 text-center">
          <a href="/services" className="btn-primary">
            Learn More About My Services
          </a>
        </div>
      </div>
    </section>
  )
}

export default Services
