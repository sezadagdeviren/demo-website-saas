import Hero from '@/components/Hero'
import FeaturedPosts from '@/components/FeaturedPosts'
import CategorySection from '@/components/CategorySection'
import LatestPosts from '@/components/LatestPosts'
import NewsletterCTA from '@/components/NewsletterCTA'

export default function Home() {
  return (
    <>
      <Hero />
      <FeaturedPosts />
      <CategorySection />
      <LatestPosts />
      <NewsletterCTA />
    </>
  )
}
