'use client'

import { FiLayers, FiUsers, FiBarChart2, FiClock, FiShield, FiGlobe } from 'react-icons/fi'
import { motion } from 'framer-motion'

interface Feature {
  icon: React.ReactNode
  title: string
  description: string
}

const features: Feature[] = [
  {
    icon: <FiLayers size={24} />,
    title: 'Intuitive Interface',
    description: 'Our user-friendly interface ensures that you can navigate and use all features with ease, regardless of technical expertise.'
  },
  {
    icon: <FiUsers size={24} />,
    title: 'Team Collaboration',
    description: 'Enable seamless collaboration with real-time updates, shared workspaces, and integrated communication tools.'
  },
  {
    icon: <FiBarChart2 size={24} />,
    title: 'Advanced Analytics',
    description: 'Gain valuable insights with comprehensive analytics and customizable reports to make data-driven decisions.'
  },
  {
    icon: <FiClock size={24} />,
    title: 'Automation',
    description: 'Save time and reduce errors by automating repetitive tasks and workflows with our powerful automation engine.'
  },
  {
    icon: <FiShield size={24} />,
    title: 'Enterprise Security',
    description: 'Rest easy knowing your data is protected with enterprise-grade security features and compliance standards.'
  },
  {
    icon: <FiGlobe size={24} />,
    title: 'Global Accessibility',
    description: 'Access your workspace from anywhere in the world with our cloud-based platform and mobile applications.'
  }
]

const Features = () => {
  return (
    <section id="features" className="section bg-foreground/5">
      <div className="container">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <span className="inline-block px-3 py-1 bg-primary-100 text-primary-800 rounded-full text-sm font-medium mb-4">
              Features
            </span>
            <h2 className="section-title">Everything You Need in One Place</h2>
            <p className="text-lg text-muted">
              Our comprehensive suite of features is designed to streamline your workflow and boost productivity across your entire organization.
            </p>
          </motion.div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="bg-background rounded-lg p-6 shadow-md"
            >
              <div className="w-12 h-12 bg-primary-100 text-primary-600 rounded-lg flex items-center justify-center mb-4">
                {feature.icon}
              </div>
              <h3 className="text-xl font-display font-bold mb-3">{feature.title}</h3>
              <p className="text-muted">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Features
