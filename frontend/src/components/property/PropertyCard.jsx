import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Navigation, Pagination } from 'swiper/modules'
import { MapPin, BedDouble, Maximize, Sofa } from 'lucide-react'
import { cn } from '../../utils/cn'
import { formatPrice } from '../../utils/formatPrice'

import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/pagination'

const statusClassNames = {
  available: 'bg-emerald-500/90 text-white',
  rented: 'bg-red-500/90 text-white',
  sold: 'bg-gray-700/90 text-white',
}

export default function PropertyCard({ property }) {
  const { t, i18n } = useTranslation()

  const lang = i18n.language === 'en' ? 'en' : 'fr'

  const statusClassName = statusClassNames[property.status] || statusClassNames.available

  const {
    id,
    title,
    type,
    status,
    price,
    currency,
    location,
    specs,
    images,
    listingType,
    negotiable,
  } = property

  const isAchat = listingType === 'achat'

  return (
    <Link
      to={`/property/${id}`}
      className={cn(
        'group block rounded-xl bg-white overflow-hidden border border-gray-100',
        'shadow-sm hover:shadow-lg transition-shadow duration-300'
      )}
    >
      {/* Image Carousel */}
      <div className="relative aspect-[4/3] overflow-hidden">
        <Swiper
          modules={[Navigation, Pagination]}
          navigation
          pagination={{ clickable: true }}
          loop={images?.length > 1}
          className="h-full w-full property-card-swiper"
          onClick={(swiper, e) => e.stopPropagation()}
        >
          {images?.length > 0 ? (
            images.filter(Boolean).map((img, index) => (
              <SwiperSlide key={index}>
                <img
                  src={img?.url || img}
                  alt={`${title?.[lang] || ''} - ${index + 1}`}
                  className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </SwiperSlide>
            ))
          ) : (
            <SwiperSlide>
              <div className="h-full w-full bg-gray-200 flex items-center justify-center">
                <span className="text-gray-400 text-sm">
                  {t('property.noImage', 'Aucune image')}
                </span>
              </div>
            </SwiperSlide>
          )}
        </Swiper>

        {/* Badges */}
        <div className="absolute top-3 left-3 z-10 flex items-center gap-2 flex-wrap">
          <span
            className={cn(
              'px-2.5 py-1 rounded-full text-xs font-semibold backdrop-blur-sm',
              statusClassName
            )}
          >
            {t(`property.${status}`)}
          </span>
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-primary-600/90 text-white backdrop-blur-sm">
            {t(`types.${type}`)}
          </span>
          {isAchat && (
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-600/90 text-white backdrop-blur-sm">
              {t('property.forSale')}
            </span>
          )}
          {isAchat && negotiable && (
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/90 text-white backdrop-blur-sm">
              {t('property.negotiable')}
            </span>
          )}
        </div>
      </div>

      {/* Card Body */}
      <div className="p-4 space-y-3">
        {/* Price */}
        <div className="flex items-baseline justify-between">
          <p className="text-lg font-bold text-primary-700">
            {formatPrice(price, currency)}
            {!isAchat && (
              <span className="text-sm font-normal text-gray-500">
                {t('property.perMonth')}
              </span>
            )}
          </p>
        </div>

        {/* Title */}
        <h3 className="font-semibold text-gray-900 leading-snug line-clamp-1 group-hover:text-primary-600 transition-colors">
          {title?.[lang] || title?.fr || ''}
        </h3>

        {/* Location */}
        <div className="flex items-center gap-1.5 text-gray-500 text-sm">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-accent-500" />
          <span className="truncate">
            {[location?.neighborhood, location?.city]
              .filter(Boolean)
              .join(', ')}
          </span>
        </div>

        {/* Specs Row */}
        <div className="flex items-center gap-4 pt-2 border-t border-gray-100 text-sm text-gray-600">
          {specs?.rooms != null && (
            <div className="flex items-center gap-1.5" title={t('property.rooms')}>
              <BedDouble className="h-4 w-4 text-primary-500" />
              <span>{specs.rooms}</span>
            </div>
          )}
          {specs?.surface != null && (
            <div className="flex items-center gap-1.5" title={t('property.surface')}>
              <Maximize className="h-4 w-4 text-primary-500" />
              <span>{specs.surface} m²</span>
            </div>
          )}
          {specs?.furnished && (
            <div className="flex items-center gap-1.5" title={t('property.furnished')}>
              <Sofa className="h-4 w-4 text-accent-500" />
              <span>{t('property.furnished')}</span>
            </div>
          )}
        </div>
      </div>
    </Link>
  )
}
