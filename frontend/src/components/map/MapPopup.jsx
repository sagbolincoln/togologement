import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { MapPin } from 'lucide-react'
import { formatPrice } from '../../utils/formatPrice'
import { cn } from '../../utils/cn'

export default function MapPopup({ property, className }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language

  const title = property.title[lang] || property.title.fr
  const firstImg = property.images?.[0]
  const thumbnail = firstImg?.url || firstImg

  return (
    <div className={cn('w-56', className)}>
      {thumbnail && (
        <img
          src={thumbnail}
          alt={title}
          className="h-28 w-full rounded-t-lg object-cover"
        />
      )}

      <div className="space-y-1.5 p-2.5">
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-gray-900">
          {title}
        </h3>

        <p className="text-sm font-bold text-primary-600">
          {formatPrice(property.price, property.currency)}
          <span className="ml-1 text-xs font-normal text-gray-500">
            {t('property.perMonth')}
          </span>
        </p>

        <p className="flex items-center gap-1 text-xs text-gray-500">
          <MapPin className="h-3 w-3 shrink-0" />
          {property.location.city}
          {property.location.neighborhood && (
            <span>, {property.location.neighborhood}</span>
          )}
        </p>

        <Link
          to={`/property/${property.id}`}
          className="mt-2 inline-block w-full rounded-md bg-primary-600 px-3 py-1.5 text-center text-xs font-medium text-white transition-colors hover:bg-primary-700"
        >
          {t('property.details')}
        </Link>
      </div>
    </div>
  )
}
