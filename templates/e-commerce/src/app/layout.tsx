'use client';

import { Inter } from 'next/font/google';
import './globals.css';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { ThemeProvider, lightTheme, SiteConfig, useTheme } from '@demo-saas/themes';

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
    <ThemeProvider theme={lightTheme}>
      <LayoutContent>{children}</LayoutContent>
    </ThemeProvider>
  );
}

function LayoutContent({ children }: { children: React.ReactNode }) {
  const { customization } = useTheme();

  // Dynamic site configuration merged with defaults
  const dynamicSiteConfig: SiteConfig = {
    ...siteConfig,
    name: customization?.brandSettings?.logo ? "" : (customization?.brandSettings?.primaryColor ? "My Store" : siteConfig.name),
    logo: customization?.brandSettings?.logo || siteConfig.logo,
  };

  return (
    <html lang="en">
      <body className={inter.className}>
        <div className="flex flex-col min-h-screen">
          <Header siteConfig={dynamicSiteConfig} />
          <main className="flex-grow">{children}</main>
          <Footer siteConfig={dynamicSiteConfig} />
        </div>
      </body>
    </html>
  );
}
