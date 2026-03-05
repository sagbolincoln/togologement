import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { SlidersHorizontal, X, RotateCcw } from 'lucide-react'
import { usePropertyStore } from '../../store/usePropertyStore'
import { cities } from '../../data/cities'
import { PROPERTY_TYPES, LISTING_TYPES } from '../../utils/constants'
import { cn } from '../../utils/cn'

function FilterSection({ label, children }) {
  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-medium text-gray-700">
        {label}
      </label>
      {children}
    </div>
  )
}

const selectClasses = cn(
  'w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900',
  'focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent',
  'transition-colors duration-150'
)

const inputClasses = cn(
  'w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900',
  'placeholder:text-gray-400',
  'focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent',
  'transition-colors duration-150'
)

function FilterContent() {
  const { t } = useTranslation()
  const { filters, setFilter, resetFilters } = usePropertyStore()

  const handlePriceChange = (key, value) => {
    const parsed = value === '' ? (key === 'minPrice' ? 0 : Infinity) : Number(value)
    setFilter(key, parsed)
  }

  return (
    <div className="space-y-5">
      {/* Listing type toggle */}
      <FilterSection label={t('filters.listingType')}>
        <div className="flex rounded-lg border border-gray-300 overflow-hidden">
          <button
            type="button"
            onClick={() => setFilter('listingType', '')}
            className={cn(
              'flex-1 px-3 py-2 text-sm font-medium transition-colors',
              !filters.listingType
                ? 'bg-primary-600 text-white'
                : 'bg-white text-gray-600 hover:bg-gray-50'
            )}
          >
            {t('filters.all')}
          </button>
          {LISTING_TYPES.map((lt) => (
            <button
              key={lt}
              type="button"
              onClick={() => setFilter('listingType', lt)}
              className={cn(
                'flex-1 px-3 py-2 text-sm font-medium transition-colors border-l border-gray-300',
                filters.listingType === lt
                  ? 'bg-primary-600 text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-50'
              )}
            >
              {t(`listingType.${lt}`)}
            </button>
          ))}
        </div>
      </FilterSection>

      {/* Property type */}
      <FilterSection label={t('filters.type')}>
        <select
          value={filters.type}
          onChange={(e) => setFilter('type', e.target.value)}
          className={selectClasses}
        >
          <option value="">{t('filters.allTypes')}</option>
          {PROPERTY_TYPES.map((type) => (
            <option key={type} value={type}>
              {t(`types.${type}`)}
            </option>
          ))}
        </select>
      </FilterSection>

      {/* City */}
      <FilterSection label={t('filters.city')}>
        <select
          value={filters.city}
          onChange={(e) => setFilter('city', e.target.value)}
          className={selectClasses}
        >
          <option value="">{t('filters.allCities')}</option>
          {cities.map((city) => (
            <option key={city.id} value={city.name}>
              {city.name}
            </option>
          ))}
        </select>
      </FilterSection>

      {/* Price range */}
      <FilterSection label={t('filters.priceRange')}>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min="0"
            placeholder={t('filters.minPrice')}
            value={filters.minPrice === 0 ? '' : filters.minPrice}
            onChange={(e) => handlePriceChange('minPrice', e.target.value)}
            className={inputClasses}
          />
          <span className="text-gray-400 shrink-0">-</span>
          <input
            type="number"
            min="0"
            placeholder={t('filters.maxPrice')}
            value={filters.maxPrice === Infinity ? '' : filters.maxPrice}
            onChange={(e) => handlePriceChange('maxPrice', e.target.value)}
            className={inputClasses}
          />
        </div>
      </FilterSection>

      {/* Rooms */}
      <FilterSection label={t('filters.rooms')}>
        <select
          value={filters.rooms}
          onChange={(e) => setFilter('rooms', e.target.value)}
          className={selectClasses}
        >
          <option value="">{t('filters.all')}</option>
          {[1, 2, 3, 4, 5].map((n) => (
            <option key={n} value={n}>
              {n === 5 ? '5+' : n}
            </option>
          ))}
        </select>
      </FilterSection>

      {/* Furnished */}
      <FilterSection label={t('filters.furnished')}>
        <select
          value={filters.furnished}
          onChange={(e) => setFilter('furnished', e.target.value)}
          className={selectClasses}
        >
          <option value="">{t('filters.all')}</option>
          <option value="yes">{t('property.furnished')}</option>
          <option value="no">{t('property.unfurnished')}</option>
        </select>
      </FilterSection>

      {/* Status */}
      <FilterSection label={t('filters.status')}>
        <select
          value={filters.status}
          onChange={(e) => setFilter('status', e.target.value)}
          className={selectClasses}
        >
          <option value="">{t('filters.all')}</option>
          <option value="available">{t('property.available')}</option>
          <option value="rented">{t('property.rented')}</option>
          <option value="sold">{t('property.sold')}</option>
        </select>
      </FilterSection>

      {/* Reset button */}
      <button
        onClick={resetFilters}
        className={cn(
          'w-full inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5',
          'text-sm font-medium text-gray-600',
          'border border-gray-300 bg-white',
          'hover:bg-gray-50 hover:text-gray-900',
          'transition-colors duration-200',
          'focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2'
        )}
      >
        <RotateCcw className="h-4 w-4" />
        {t('filters.reset')}
      </button>
    </div>
  )
}

export default function FilterSidebar({ mobile = false, open = false, onClose }) {
  const { t } = useTranslation()

  // Mobile: slide-over drawer
  if (mobile) {
    return (
      <>
        {/* Backdrop */}
        {open && (
          <div
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
            onClick={onClose}
          />
        )}

        {/* Drawer */}
        <div
          className={cn(
            'fixed inset-y-0 left-0 z-50 w-80 max-w-[85vw] bg-white shadow-xl',
            'transform transition-transform duration-300 ease-in-out lg:hidden',
            'overflow-y-auto',
            open ? 'translate-x-0' : '-translate-x-full'
          )}
        >
          {/* Drawer header */}
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-5 w-5 text-primary-600" />
              <h2 className="text-lg font-semibold text-gray-900">
                {t('filters.title')}
              </h2>
            </div>
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Drawer body */}
          <div className="p-5">
            <FilterContent />
          </div>
        </div>
      </>
    )
  }

  // Desktop: static sidebar card
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center gap-2">
        <SlidersHorizontal className="h-5 w-5 text-primary-600" />
        <h2 className="text-lg font-semibold text-gray-900">
          {t('filters.title')}
        </h2>
      </div>
      <FilterContent />
    </div>
  )
}
