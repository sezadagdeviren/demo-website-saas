'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { FiMenu, FiX, FiMoon, FiSun, FiSearch } from 'react-icons/fi'
import { useTheme, lightTheme, darkTheme } from '@demo-saas/themes'

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const pathname = usePathname()
  const { theme, setTheme, customization } = useTheme()
  const isDark = theme.colors.background === darkTheme.colors.background

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen)
  const closeMenu = () => setIsMenuOpen(false)

  const toggleTheme = () => {
    setTheme(isDark ? lightTheme : darkTheme)
  }

  const toggleSearch = () => {
    setIsSearchOpen(!isSearchOpen)
    if (!isSearchOpen) {
      setTimeout(() => {
        document.getElementById('search-input')?.focus()
      }, 100)
    }
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      // In a real app, this would navigate to search results
      console.log(`Searching for: ${searchQuery}`)
      setIsSearchOpen(false)
      setSearchQuery('')
    }
  }

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10)
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const navItems = [
    { name: 'Home', path: '/' },
    { name: 'Articles', path: '/articles' },
    { name: 'Categories', path: '/categories' },
    { name: 'About', path: '/about' },
    { name: 'Contact', path: '/contact' },
  ]

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-background/95 backdrop-blur-md shadow-md py-3' : 'bg-transparent py-5'
        }`}
    >
      <div className="container flex items-center justify-between">
        <Link href="/" className="flex items-center space-x-2" onClick={closeMenu}>
          <div className="relative w-10 h-10">
            <Image
              src={customization?.brandSettings?.logo || "/blog-logo.svg"}
              alt="Blog Logo"
              fill
              className="object-contain"
              priority
            />
          </div>
          <span className="text-xl font-serif font-bold">Insights</span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-6">
          {navItems.map((item) => (
            <Link
              key={item.path}
              href={item.path}
              className={`text-sm font-medium transition-colors hover:text-primary-600 ${pathname === item.path ? 'text-primary-600' : 'text-foreground/80'
                }`}
            >
              {item.name}
            </Link>
          ))}
          <button
            onClick={toggleSearch}
            className="p-2 rounded-full hover:bg-foreground/10 transition-colors"
            aria-label="Search"
          >
            <FiSearch size={20} />
          </button>
          <button
            onClick={toggleTheme}
            className="p-2 rounded-full hover:bg-foreground/10 transition-colors"
            aria-label="Toggle theme"
          >
            {isDark ? <FiSun size={20} /> : <FiMoon size={20} />}
          </button>
        </nav>

        {/* Mobile Navigation Toggle */}
        <div className="flex items-center md:hidden">
          <button
            onClick={toggleSearch}
            className="p-2 mr-2 rounded-full hover:bg-foreground/10 transition-colors"
            aria-label="Search"
          >
            <FiSearch size={20} />
          </button>
          <button
            onClick={toggleTheme}
            className="p-2 mr-2 rounded-full hover:bg-foreground/10 transition-colors"
            aria-label="Toggle theme"
          >
            {isDark ? <FiSun size={20} /> : <FiMoon size={20} />}
          </button>
          <button
            onClick={toggleMenu}
            className="p-2 rounded-full hover:bg-foreground/10 transition-colors"
            aria-label="Toggle menu"
          >
            {isMenuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-background border-t border-foreground/10 py-4">
          <div className="container flex flex-col space-y-4">
            {navItems.map((item) => (
              <Link
                key={item.path}
                href={item.path}
                onClick={closeMenu}
                className={`text-base font-medium transition-colors hover:text-primary-600 ${pathname === item.path ? 'text-primary-600' : 'text-foreground/80'
                  }`}
              >
                {item.name}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Search Overlay */}
      {isSearchOpen && (
        <div className="absolute top-full left-0 right-0 bg-background/95 backdrop-blur-md shadow-md p-4 border-t border-foreground/10">
          <div className="container">
            <form onSubmit={handleSearch} className="flex items-center">
              <input
                id="search-input"
                type="text"
                placeholder="Search articles..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-2 rounded-lg border border-foreground/20 bg-background focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              <button
                type="submit"
                className="ml-2 p-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                aria-label="Submit search"
              >
                <FiSearch size={20} />
              </button>
              <button
                type="button"
                onClick={toggleSearch}
                className="ml-2 p-2 bg-foreground/10 rounded-lg hover:bg-foreground/20 transition-colors"
                aria-label="Close search"
              >
                <FiX size={20} />
              </button>
            </form>
          </div>
        </div>
      )}
    </header>
  )
}

export default Header
