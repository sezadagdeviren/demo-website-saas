'use client'

import { useState } from 'react'
import { FiChevronDown, FiChevronUp } from 'react-icons/fi'
import { motion, AnimatePresence } from 'framer-motion'

interface FAQItem {
  question: string
  answer: string
}

const faqItems: FAQItem[] = [
  {
    question: "How does the 14-day free trial work?",
    answer: "Our 14-day free trial gives you full access to all features of your selected plan with no credit card required. At the end of the trial period, you can choose to subscribe to continue using the service, or your account will automatically downgrade to our limited free tier."
  },
  {
    question: "Can I change plans later?",
    answer: "Yes, you can upgrade or downgrade your plan at any time. When upgrading, you'll be charged the prorated difference for the remainder of your billing cycle. When downgrading, the new rate will apply at the start of your next billing cycle."
  },
  {
    question: "Is there a limit to how many team members I can add?",
    answer: "The number of team members you can add depends on your plan. The Starter plan allows up to 5 team members, the Professional plan allows up to 20 team members, and the Enterprise plan offers unlimited team members."
  },
  {
    question: "Do you offer discounts for non-profits or educational institutions?",
    answer: "Yes, we offer special pricing for qualified non-profit organizations and educational institutions. Please contact our sales team with verification of your status to learn more about these discounts."
  },
  {
    question: "How secure is my data?",
    answer: "We take data security very seriously. Our platform uses industry-standard encryption, regular security audits, and follows best practices for data protection. We are compliant with GDPR, CCPA, and other relevant regulations. For Enterprise customers, we offer additional security features including SSO, audit logs, and custom data retention policies."
  },
  {
    question: "What kind of support do you offer?",
    answer: "All plans include access to our help center, community forums, and email support. Response times vary by plan: Starter (24 hours), Professional (4 hours), and Enterprise (1 hour). Enterprise customers also receive a dedicated account manager and priority support."
  }
]

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0)
  
  const toggleItem = (index: number) => {
    setOpenIndex(openIndex === index ? null : index)
  }
  
  return (
    <section id="faq" className="section">
      <div className="container">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <span className="inline-block px-3 py-1 bg-primary-100 text-primary-800 rounded-full text-sm font-medium mb-4">
              FAQ
            </span>
            <h2 className="section-title">Frequently Asked Questions</h2>
            <p className="text-lg text-muted">
              Find answers to common questions about our platform, pricing, and features.
            </p>
          </motion.div>
        </div>
        
        <div className="max-w-3xl mx-auto">
          {faqItems.map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="mb-4"
            >
              <button
                onClick={() => toggleItem(index)}
                className={`flex justify-between items-center w-full text-left p-6 rounded-lg ${
                  openIndex === index
                    ? 'bg-primary-50'
                    : 'bg-background hover:bg-foreground/5'
                } transition-colors`}
              >
                <span className="font-display font-bold">{item.question}</span>
                {openIndex === index ? (
                  <FiChevronUp className="flex-shrink-0" />
                ) : (
                  <FiChevronDown className="flex-shrink-0" />
                )}
              </button>
              <AnimatePresence>
                {openIndex === index && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <div className="p-6 pt-3">
                      <p className="text-muted">{item.answer}</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="text-center mt-12"
        >
          <p className="text-muted">
            Still have questions? <a href="#contact" className="text-primary-600 hover:underline">Contact our support team</a> for more information.
          </p>
        </motion.div>
      </div>
    </section>
  )
}

export default FAQ
