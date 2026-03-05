import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowRight } from 'lucide-react'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Navigation, Autoplay } from 'swiper/modules'
import 'swiper/css'
import 'swiper/css/navigation'
import PropertyCard from '../property/PropertyCard'
import { usePropertyStore } from '../../store/usePropertyStore'

function FeaturedSection({ title, subtitle, properties, ctaLabel, ctaLink }) {
  if (properties.length === 0) return null

  return (
    <div className="mb-16 last:mb-0">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="text-center mb-10"
      >
        <h3 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3">
          {title}
        </h3>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          {subtitle}
        </p>
      </motion.div>

      <Swiper
        modules={[Navigation, Autoplay]}
        spaceBetween={24}
        slidesPerView={1}
        navigation
        autoplay={{ delay: 5000, disableOnInteraction: false }}
        breakpoints={{
          640: { slidesPerView: 2 },
          1024: { slidesPerView: 3 },
        }}
        className="pb-4"
      >
        {properties.map((property) => (
          <SwiperSlide key={property.id}>
            <PropertyCard property={property} />
          </SwiperSlide>
        ))}
      </Swiper>

      <div className="text-center mt-8">
        <Link
          to={ctaLink}
          className="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white font-semibold rounded-xl transition-colors"
        >
          {ctaLabel}
          <ArrowRight className="h-5 w-5" />
        </Link>
      </div>
    </div>
  )
}

export default function FeaturedListings() {
  const { t } = useTranslation()
  const getFeaturedProperties = usePropertyStore((s) => s.getFeaturedProperties)
  const featured = getFeaturedProperties()

  const rentals = featured.filter((p) => p.listingType !== 'achat')
  const purchases = featured.filter((p) => p.listingType === 'achat')

  if (rentals.length === 0 && purchases.length === 0) return null

  return (
    <section className="py-16 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <FeaturedSection
          title={t('home.featuredRentals')}
          subtitle={t('home.featuredRentalsSub')}
          properties={rentals}
          ctaLabel={t('home.seeAllRentals')}
          ctaLink="/listings?listingType=location"
        />

        <FeaturedSection
          title={t('home.featuredPurchases')}
          subtitle={t('home.featuredPurchasesSub')}
          properties={purchases}
          ctaLabel={t('home.seeAllPurchases')}
          ctaLink="/listings?listingType=achat"
        />
      </div>
    </section>
  )
}
