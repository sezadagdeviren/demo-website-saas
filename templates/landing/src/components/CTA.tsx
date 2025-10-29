'use client'

import { motion } from 'framer-motion'

const CTA = () => {
  return (
    <section id="get-started" className="section">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="bg-gradient-to-r from-primary-600 to-secondary-600 rounded-2xl p-8 md:p-12 text-white"
        >
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
              Ready to Transform Your Workflow?
            </h2>
            <p className="text-white/80 text-lg mb-8">
              Join thousands of teams that have already improved their productivity with our platform. 
              Start your 14-day free trial today, no credit card required.
            </p>
            
            <form className="flex flex-col sm:flex-row gap-4 max-w-xl mx-auto">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-4 py-3 rounded-lg bg-white text-foreground focus:outline-none focus:ring-2 focus:ring-white"
                required
              />
              <button
                type="submit"
                className="px-6 py-3 bg-white text-primary-600 rounded-lg font-medium transition-colors hover:bg-white/90"
              >
                Get Started Free
              </button>
            </form>
            
            <p className="text-white/70 text-sm mt-6">
              By signing up, you agree to our <a href="#" className="underline">Terms of Service</a> and <a href="#" className="underline">Privacy Policy</a>.
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

export default CTA
