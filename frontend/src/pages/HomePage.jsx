import HeroSection from '../components/home/HeroSection'
import FeaturedListings from '../components/home/FeaturedListings'
import HowItWorks from '../components/home/HowItWorks'
import StatsSection from '../components/home/StatsSection'
import CTASection from '../components/home/CTASection'

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <FeaturedListings />
      <HowItWorks />
      <StatsSection />
      <CTASection />
    </>
  )
}
