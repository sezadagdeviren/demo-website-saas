'use client'

import Link from 'next/link'
import { FiGithub, FiTwitter, FiLinkedin, FiInstagram } from 'react-icons/fi'

const Footer = () => {
  const currentYear = new Date().getFullYear()
  
  const footerLinks = [
    {
      title: 'Pages',
      links: [
        { name: 'Home', href: '/' },
        { name: 'About', href: '/about' },
        { name: 'Projects', href: '/projects' },
        { name: 'Services', href: '/services' },
        { name: 'Contact', href: '/contact' },
      ],
    },
    {
      title: 'Services',
      links: [
        { name: 'Web Design', href: '/services#web-design' },
        { name: 'UI/UX Design', href: '/services#ui-ux-design' },
        { name: 'Branding', href: '/services#branding' },
        { name: 'Development', href: '/services#development' },
        { name: 'Consultation', href: '/services#consultation' },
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
    { name: 'GitHub', icon: <FiGithub size={20} />, href: 'https://github.com' },
    { name: 'Twitter', icon: <FiTwitter size={20} />, href: 'https://twitter.com' },
    { name: 'LinkedIn', icon: <FiLinkedin size={20} />, href: 'https://linkedin.com' },
    { name: 'Instagram', icon: <FiInstagram size={20} />, href: 'https://instagram.com' },
  ]

  return (
    <footer className="bg-background border-t border-foreground/10 py-12">
      <div className="container">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <Link href="/" className="flex items-center space-x-2">
              <span className="text-xl font-serif font-bold">Portfolio</span>
            </Link>
            <p className="mt-4 text-muted">
              Showcasing my creative work and professional services with a focus on quality and attention to detail.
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
        
        <div className="mt-12 pt-8 border-t border-foreground/10 flex flex-col md:flex-row justify-between items-center">
          <p className="text-muted text-sm">
            &copy; {currentYear} Portfolio Template. All rights reserved.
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
