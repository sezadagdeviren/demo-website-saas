import './globals.css'
import type { Metadata } from 'next'
import { Inter, Playfair_Display, Roboto_Mono } from 'next/font/google'
import { ThemeProvider } from '@demo-saas/themes'
import { CustomizationProvider } from '@/contexts/CustomizationContext'
import Header from '@/components/Header'
import Footer from '@/components/Footer'

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
})

const playfair = Playfair_Display({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-playfair',
})

const robotoMono = Roboto_Mono({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-roboto-mono',
})

export const metadata: Metadata = {
  title: 'Portfolio Template | Demo SaaS',
  description: 'A professional portfolio template for showcasing your work and services',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable} ${robotoMono.variable}`}>
      <body>
        <ThemeProvider>
          <CustomizationProvider>
            <Header />
            <main>
              {children}
            </main>
            <Footer />
          </CustomizationProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
