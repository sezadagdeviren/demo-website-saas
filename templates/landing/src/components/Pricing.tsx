'use client'

import { useState } from 'react'
import { FiCheck } from 'react-icons/fi'
import { motion } from 'framer-motion'

interface PricingPlan {
  name: string
  price: {
    monthly: number
    annual: number
  }
  description: string
  features: string[]
  cta: string
  popular?: boolean
}

const plans: PricingPlan[] = [
  {
    name: 'Starter',
    price: {
      monthly: 29,
      annual: 19,
    },
    description: 'Perfect for individuals and small teams getting started.',
    features: [
      'Up to 5 team members',
      '10 projects',
      'Basic analytics',
      '24-hour support response time',
      'Standard integrations',
      '5GB storage'
    ],
    cta: 'Start Free Trial'
  },
  {
    name: 'Professional',
    price: {
      monthly: 79,
      annual: 59,
    },
    description: 'Ideal for growing teams that need more power and flexibility.',
    features: [
      'Up to 20 team members',
      'Unlimited projects',
      'Advanced analytics',
      '4-hour support response time',
      'Premium integrations',
      '50GB storage',
      'Custom reporting',
      'API access'
    ],
    cta: 'Start Free Trial',
    popular: true
  },
  {
    name: 'Enterprise',
    price: {
      monthly: 199,
      annual: 149,
    },
    description: 'Advanced features and support for large organizations.',
    features: [
      'Unlimited team members',
      'Unlimited projects',
      'Enterprise analytics',
      '1-hour support response time',
      'Enterprise integrations',
      'Unlimited storage',
      'Custom reporting',
      'API access',
      'Dedicated account manager',
      'SSO and advanced security'
    ],
    cta: 'Contact Sales'
  }
]

const Pricing = () => {
  const [isAnnual, setIsAnnual] = useState(true)
  
  return (
    <section id="pricing" className="section">
      <div className="container">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <span className="inline-block px-3 py-1 bg-primary-100 text-primary-800 rounded-full text-sm font-medium mb-4">
              Pricing
            </span>
            <h2 className="section-title">Simple, Transparent Pricing</h2>
            <p className="text-lg text-muted">
              Choose the plan that's right for your team. All plans include a 14-day free trial with no credit card required.
            </p>
            
            {/* Billing Toggle */}
            <div className="flex items-center justify-center mt-8">
              <span className={`mr-3 ${!isAnnual ? 'font-medium' : 'text-muted'}`}>Monthly</span>
              <button
                onClick={() => setIsAnnual(!isAnnual)}
                className="relative inline-flex h-6 w-12 items-center rounded-full bg-primary-200"
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-primary-600 transition ${
                    isAnnual ? 'translate-x-7' : 'translate-x-1'
                  }`}
                />
              </button>
              <span className={`ml-3 ${isAnnual ? 'font-medium' : 'text-muted'}`}>
                Annual <span className="text-xs text-primary-600">(Save 25%)</span>
              </span>
            </div>
          </motion.div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {plans.map((plan, index) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className={`bg-background rounded-lg p-8 shadow-md border ${
                plan.popular ? 'border-primary-500 relative' : 'border-foreground/10'
              }`}
            >
              {plan.popular && (
                <span className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-primary-600 text-white text-xs font-bold px-3 py-1 rounded-full">
                  Most Popular
                </span>
              )}
              <h3 className="text-xl font-display font-bold mb-2">{plan.name}</h3>
              <div className="mb-4">
                <span className="text-4xl font-display font-bold">
                  ${isAnnual ? plan.price.annual : plan.price.monthly}
                </span>
                <span className="text-muted">/month</span>
              </div>
              <p className="text-muted mb-6">{plan.description}</p>
              
              <ul className="space-y-3 mb-8">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start">
                    <FiCheck className="text-primary-600 mt-1 mr-2" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
              
              <button
                className={`w-full py-3 px-4 rounded-lg font-medium transition-colors ${
                  plan.popular
                    ? 'bg-primary-600 hover:bg-primary-700 text-white'
                    : 'border border-primary-600 text-primary-600 hover:bg-primary-50'
                }`}
              >
                {plan.cta}
              </button>
            </motion.div>
          ))}
        </div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mt-16 text-center"
        >
          <p className="text-muted">
            Need a custom plan? <a href="#contact" className="text-primary-600 hover:underline">Contact us</a> for enterprise pricing.
          </p>
        </motion.div>
      </div>
    </section>
  )
}

export default Pricing
