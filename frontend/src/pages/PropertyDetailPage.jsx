import { useEffect, useRef, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion } from 'motion/react'
import {
  ArrowLeft, MapPin, BedDouble, Bath, Maximize,
  Building, Sofa, Calendar, KeyRound
} from 'lucide-react'
import { usePropertyStore } from '../store/usePropertyStore'
import { useAuthStore } from '../store/useAuthStore'
import { useRentalStore } from '../store/useRentalStore'
import { formatPrice } from '../utils/formatPrice'
import { amenitiesConfig } from '../data/amenities'
import PropertyGallery from '../components/property/PropertyGallery'
import ContactForm from '../components/contact/ContactForm'
import RentalRequestModal from '../components/rental/RentalRequestModal'
import MapView from '../components/map/MapView'
import PropertyCard from '../components/property/PropertyCard'
import { trackPropertyView } from '../services/api'
import { cn } from '../utils/cn'

export default function PropertyDetailPage() {
  const { id } = useParams()
  const { t, i18n } = useTranslation()
  const lang = i18n.language === 'en' ? 'en' : 'fr'
  const navigate = useNavigate()
  const getPropertyById = usePropertyStore((s) => s.getPropertyById)
  const properties = usePropertyStore((s) => s.properties)
  const property = getPropertyById(id)
  const viewTracked = useRef(false)
  const user = useAuthStore((s) => s.user)
  const role = useAuthStore((s) => s.role)
  const tenantRequests = useRentalStore((s) => s.tenantRequests)
  const fetchTenantRequests = useRentalStore((s) => s.fetchTenantRequests)
  const [showRentalModal, setShowRentalModal] = useState(false)

  useEffect(() => {
    if (id && !viewTracked.current) {
      viewTracked.current = true
      trackPropertyView(id)
    }
  }, [id])

  useEffect(() => {
    if (user && role === 'tenant') {
      fetchTenantRequests()
    }
  }, [user, role, fetchTenantRequests])

  if (!property) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">{t('notFound.title')}</h2>
        <Link to="/listings" className="text-primary-600 hover:underline">
          {t('property.backToListings')}
        </Link>
      </div>
    )
  }

  const isAchat = property.listingType === 'achat'

  // Rental button logic
  const isOwner = user && property.owner && user.id === property.owner.id
  const hasPendingRequest = role === 'tenant' && tenantRequests.some(
    (r) => r.property.id === Number(property.id) && r.status === 'pending'
  )
  const canRent = !isAchat && property.status === 'available' && user && !isOwner && !hasPendingRequest

  const handleRentClick = () => {
    if (!user) {
      navigate('/login')
      return
    }
    setShowRentalModal(true)
  }

  const similarProperties = properties
    .filter((p) => p.id !== property.id && p.listingType === property.listingType && (p.type === property.type || p.location.city === property.location.city))
    .slice(0, 3)

  const specs = [
    { icon: BedDouble, label: `${property.specs.rooms} ${t('property.rooms')}`, value: true },
    { icon: BedDouble, label: `${property.specs.bedrooms} ${t('property.bedrooms')}`, value: true },
    { icon: Bath, label: `${property.specs.bathrooms} ${t('property.bathrooms')}`, value: true },
    { icon: Maximize, label: `${property.specs.surface} m²`, value: true },
    { icon: Building, label: `${t('property.floor')} ${property.specs.floor}`, value: property.specs.floor > 0 },
    { icon: Sofa, label: property.specs.furnished ? t('property.furnished') : t('property.unfurnished'), value: true },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back link */}
      <Link
        to="/listings"
        className="inline-flex items-center gap-2 text-gray-600 hover:text-primary-600 mb-6 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        {t('property.backToListings')}
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-2"
        >
          {/* Gallery */}
          <PropertyGallery images={property.images} />

          {/* Title & Location */}
          <div className="mt-6 mb-6">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
                  {property.title[lang]}
                </h1>
                <div className="flex items-center gap-2 text-gray-600">
                  <MapPin className="h-4 w-4 text-primary-600" />
                  {property.location.neighborhood}, {property.location.city}
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl sm:text-3xl font-bold text-primary-600">
                  {formatPrice(property.price)}
                </div>
                <div className="text-sm text-gray-500">
                  {isAchat ? t('property.totalPrice') : t('property.perMonth')}
                </div>
                {isAchat && property.negotiable && (
                  <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-700">
                    {t('property.negotiable')}
                  </span>
                )}
              </div>
            </div>

            {/* Status badges */}
            <div className="flex gap-2 mt-4 flex-wrap">
              <span className={cn(
                'px-3 py-1 rounded-full text-sm font-medium',
                property.status === 'available' ? 'bg-green-100 text-green-700'
                  : property.status === 'sold' ? 'bg-gray-200 text-gray-700'
                  : 'bg-red-100 text-red-700'
              )}>
                {t(`property.${property.status}`)}
              </span>
              <span className="px-3 py-1 rounded-full text-sm font-medium bg-primary-100 text-primary-700">
                {t(`types.${property.type}`)}
              </span>
              {isAchat && (
                <span className="px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-700">
                  {t('property.forSale')}
                </span>
              )}
              {property.featured && (
                <span className="px-3 py-1 rounded-full text-sm font-medium bg-accent-100 text-accent-700">
                  {t('admin.form.featured')}
                </span>
              )}
            </div>
          </div>

          {/* Specs */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
            {specs.filter(s => s.value).map((spec, index) => (
              <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                <spec.icon className="h-5 w-5 text-primary-600 shrink-0" />
                <span className="text-sm text-gray-700">{spec.label}</span>
              </div>
            ))}
          </div>

          {/* Description */}
          <div className="mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4">{t('property.description')}</h2>
            <p className="text-gray-600 leading-relaxed whitespace-pre-line">
              {property.description[lang]}
            </p>
          </div>

          {/* Amenities */}
          <div className="mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4">{t('property.amenities')}</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {property.amenities.map((amenity) => {
                const config = amenitiesConfig[amenity]
                if (!config) return null
                const Icon = config.icon
                return (
                  <div key={amenity} className="flex items-center gap-3 p-3 bg-green-50 rounded-xl">
                    <Icon className="h-5 w-5 text-green-600 shrink-0" />
                    <span className="text-sm text-gray-700">{t(config.labelKey)}</span>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Map */}
          <div className="mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4">{t('property.location')}</h2>
            <p className="text-gray-600 mb-4 flex items-center gap-2">
              <MapPin className="h-4 w-4 text-primary-600" />
              {property.location.address}
            </p>
            <div className="h-72 rounded-xl overflow-hidden">
              <MapView
                properties={[property]}
                center={property.location.coordinates}
                zoom={15}
              />
            </div>
          </div>
        </motion.div>

        {/* Sidebar */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-1"
        >
          <div className="sticky top-24 space-y-6">
            {/* Price card */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <div className="text-3xl font-bold text-primary-600 mb-1">
                {formatPrice(property.price)}
              </div>
              <div className="text-gray-500 mb-2">
                {isAchat ? t('property.totalPrice') : t('property.perMonth')}
              </div>
              {isAchat && property.negotiable && (
                <span className="inline-block mb-4 px-3 py-1 rounded-full text-sm font-semibold bg-amber-100 text-amber-700">
                  {t('property.negotiable')}
                </span>
              )}
              <div className="mt-4">
                <ContactForm contact={property.contact} propertyId={Number(property.id)} />
              </div>

              {/* Rental request button */}
              {!isAchat && property.status === 'available' && (
                <div className="mt-4 pt-4 border-t border-gray-100">
                  {hasPendingRequest ? (
                    <button
                      disabled
                      className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gray-100 text-gray-500 rounded-lg font-medium cursor-not-allowed"
                    >
                      <KeyRound className="h-5 w-5" />
                      {t('rental.requestPending')}
                    </button>
                  ) : isOwner ? null : (
                    <button
                      onClick={handleRentClick}
                      className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors"
                    >
                      <KeyRound className="h-5 w-5" />
                      {t('rental.requestButton')}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Rental request modal */}
      <RentalRequestModal
        property={property}
        isOpen={showRentalModal}
        onClose={() => setShowRentalModal(false)}
      />

      {/* Similar properties */}
      {similarProperties.length > 0 && (
        <div className="mt-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-8">{t('property.similar')}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {similarProperties.map((p) => (
              <PropertyCard key={p.id} property={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
