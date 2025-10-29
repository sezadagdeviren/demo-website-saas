'use client'

import Link from 'next/link'
import { FiTwitter, FiInstagram, FiFacebook, FiLinkedin, FiRss } from 'react-icons/fi'

const Footer = () => {
  const currentYear = new Date().getFullYear()
  
  const footerLinks = [
    {
      title: 'Navigation',
      links: [
        { name: 'Home', href: '/' },
        { name: 'Articles', href: '/articles' },
        { name: 'Categories', href: '/categories' },
        { name: 'About', href: '/about' },
        { name: 'Contact', href: '/contact' },
      ],
    },
    {
      title: 'Categories',
      links: [
        { name: 'Technology', href: '/categories/technology' },
        { name: 'Lifestyle', href: '/categories/lifestyle' },
        { name: 'Health', href: '/categories/health' },
        { name: 'Travel', href: '/categories/travel' },
        { name: 'Business', href: '/categories/business' },
      ],
    },
    {
      title: 'Legal',
      links: [
        { name: 'Privacy Policy', href: '/privacy' },
        { name: 'Terms of Service', href: '/terms' },
        { name: 'Cookie Policy', href: '/cookies' },
      ],
    },
  ]
  
  const socialLinks = [
    { name: 'Twitter', icon: <FiTwitter size={20} />, href: 'https://twitter.com' },
    { name: 'Facebook', icon: <FiFacebook size={20} />, href: 'https://facebook.com' },
    { name: 'Instagram', icon: <FiInstagram size={20} />, href: 'https://instagram.com' },
    { name: 'LinkedIn', icon: <FiLinkedin size={20} />, href: 'https://linkedin.com' },
    { name: 'RSS', icon: <FiRss size={20} />, href: '/rss.xml' },
  ]

  return (
    <footer className="bg-background border-t border-foreground/10 py-12">
      <div className="container">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <Link href="/" className="flex items-center space-x-2">
              <span className="text-xl font-serif font-bold">Insights</span>
            </Link>
            <p className="mt-4 text-muted">
              A modern blog sharing insights, ideas, and stories about technology, lifestyle, health, and more.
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
                    <Link
                      href={link.href}
                      className="text-muted hover:text-foreground transition-colors"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        
        {/* Newsletter */}
        <div className="mt-12 pt-8 border-t border-foreground/10">
          <div className="max-w-2xl mx-auto text-center">
            <h3 className="text-xl font-medium mb-4">Subscribe to our newsletter</h3>
            <p className="text-muted mb-6">
              Get the latest articles, insights and stories delivered to your inbox weekly.
            </p>
            <form className="flex flex-col sm:flex-row gap-2">
              <input
                type="email"
                placeholder="Your email address"
                className="flex-1 px-4 py-3 rounded-lg border border-foreground/20 bg-background focus:outline-none focus:ring-2 focus:ring-primary-500"
                required
              />
              <button
                type="submit"
                className="btn-primary whitespace-nowrap"
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>
        
        <div className="mt-12 pt-8 border-t border-foreground/10 flex flex-col md:flex-row justify-between items-center">
          <p className="text-muted text-sm">
            &copy; {currentYear} Insights Blog. All rights reserved.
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
