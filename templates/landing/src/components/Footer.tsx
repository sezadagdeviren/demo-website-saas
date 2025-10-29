'use client'

import Link from 'next/link'
import { FiTwitter, FiFacebook, FiInstagram, FiLinkedin, FiGithub } from 'react-icons/fi'

const Footer = () => {
  const currentYear = new Date().getFullYear()
  
  const footerLinks = [
    {
      title: 'Product',
      links: [
        { name: 'Features', href: '#features' },
        { name: 'Pricing', href: '#pricing' },
        { name: 'Testimonials', href: '#testimonials' },
        { name: 'FAQ', href: '#faq' },
      ],
    },
    {
      title: 'Company',
      links: [
        { name: 'About', href: '/about' },
        { name: 'Careers', href: '/careers' },
        { name: 'Blog', href: '/blog' },
        { name: 'Press', href: '/press' },
      ],
    },
    {
      title: 'Resources',
      links: [
        { name: 'Documentation', href: '/docs' },
        { name: 'Help Center', href: '/help' },
        { name: 'API Reference', href: '/api' },
        { name: 'Status', href: '/status' },
      ],
    },
    {
      title: 'Legal',
      links: [
        { name: 'Privacy Policy', href: '/privacy' },
        { name: 'Terms of Service', href: '/terms' },
        { name: 'Cookie Policy', href: '/cookies' },
        { name: 'GDPR', href: '/gdpr' },
      ],
    },
  ]
  
  const socialLinks = [
    { name: 'Twitter', icon: <FiTwitter size={20} />, href: 'https://twitter.com' },
    { name: 'Facebook', icon: <FiFacebook size={20} />, href: 'https://facebook.com' },
    { name: 'Instagram', icon: <FiInstagram size={20} />, href: 'https://instagram.com' },
    { name: 'LinkedIn', icon: <FiLinkedin size={20} />, href: 'https://linkedin.com' },
    { name: 'GitHub', icon: <FiGithub size={20} />, href: 'https://github.com' },
  ]

  return (
    <footer className="bg-background border-t border-foreground/10 py-12">
      <div className="container">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-8">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center space-x-2">
              <span className="text-xl font-display font-bold">ProductX</span>
            </Link>
            <p className="mt-4 text-muted">
              Empowering businesses with innovative solutions to streamline operations and boost productivity.
            </p>
            <div className="mt-6 flex space-x-4">
              {socialLinks.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted hover:text-foreground transition-colors"
                  aria-label={social.name}
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>
          
          {/* Links */}
          {footerLinks.map((group) => (
            <div key={group.title}>
              <h3 className="font-medium text-lg mb-4">{group.title}</h3>
              <ul className="space-y-2">
                {group.links.map((link) => (
                  <li key={link.name}>
                    <a
                      href={link.href}
                      className="text-muted hover:text-foreground transition-colors"
                    >
                      {link.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        
        <div className="mt-12 pt-8 border-t border-foreground/10 flex flex-col md:flex-row justify-between items-center">
          <p className="text-muted text-sm">
            &copy; {currentYear} ProductX. All rights reserved.
          </p>
          <p className="text-muted text-sm mt-4 md:mt-0">
            Powered by <a href="#" className="text-primary-600 hover:underline">Demo SaaS Platform</a>
          </p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
