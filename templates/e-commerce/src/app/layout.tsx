'use client';

import { Inter } from 'next/font/google';
import './globals.css';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { ThemeProvider, lightTheme, SiteConfig } from '@demo-saas/themes';

const inter = Inter({ subsets: ['latin'] });

// Demo site configuration
const siteConfig: SiteConfig = {
  name: 'DemoStore',
  logo: undefined, // Use text logo
  themeConfig: lightTheme,
  navigation: [
    { label: 'Home', path: '/' },
    { label: 'Products', path: '/products' },
    { label: 'Categories', path: '/categories' },
    { label: 'Sale', path: '/sale' },
    { label: 'About', path: '/about' },
    { label: 'Contact', path: '/contact' },
  ],
  footer: {
    text: 'This is a demo e-commerce store template for the Demo Website SaaS Platform.',
    socialLinks: [
      { platform: 'Twitter', url: '#' },
      { platform: 'Facebook', url: '#' },
      { platform: 'Instagram', url: '#' },
    ],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <ThemeProvider theme={lightTheme}>
          <div className="flex flex-col min-h-screen">
            <Header siteConfig={siteConfig} />
            <main className="flex-grow">{children}</main>
            <Footer siteConfig={siteConfig} />
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
