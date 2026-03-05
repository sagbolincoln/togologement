import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router-dom'
import { motion } from 'motion/react'
import { LayoutGrid, Map, SlidersHorizontal, X } from 'lucide-react'
import { useFilteredProperties } from '../hooks/useFilteredProperties'
import { usePropertyStore } from '../store/usePropertyStore'
import { useUIStore } from '../store/useUIStore'
import PropertyGrid from '../components/property/PropertyGrid'
import FilterSidebar from '../components/filters/FilterSidebar'
import SearchInput from '../components/filters/SearchInput'
import SortDropdown from '../components/filters/SortDropdown'
import MapView from '../components/map/MapView'
import { cn } from '../utils/cn'

export default function ListingsPage() {
  const { t } = useTranslation()
  const properties = useFilteredProperties()
  const [viewMode, setViewMode] = useState('grid')
  const { mobileFiltersOpen, toggleMobileFilters, closeMobileFilters } = useUIStore()
  const [searchParams] = useSearchParams()
  const { setFilter } = usePropertyStore()

  useEffect(() => {
    const listingType = searchParams.get('listingType')
    if (listingType && (listingType === 'location' || listingType === 'achat')) {
      setFilter('listingType', listingType)
    }
  }, [searchParams, setFilter])

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          {t('listings.title')}
        </h1>
        <p className="text-gray-600">
          {t('listings.subtitle', { count: properties.length })}
        </p>
      </motion.div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex-1">
          <SearchInput />
        </div>
        <div className="flex items-center gap-3">
          <SortDropdown />
          <button
            onClick={toggleMobileFilters}
            className="lg:hidden flex items-center gap-2 px-4 py-2.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <SlidersHorizontal className="h-4 w-4" />
            {t('filters.title')}
          </button>
          <div className="hidden sm:flex items-center border border-gray-300 rounded-lg overflow-hidden">
            <button
              onClick={() => setViewMode('grid')}
              className={cn(
                'p-2.5 transition-colors',
                viewMode === 'grid' ? 'bg-primary-600 text-white' : 'text-gray-600 hover:bg-gray-100'
              )}
              aria-label={t('listings.viewGrid')}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewMode('map')}
              className={cn(
                'p-2.5 transition-colors',
                viewMode === 'map' ? 'bg-primary-600 text-white' : 'text-gray-600 hover:bg-gray-100'
              )}
              aria-label={t('listings.viewMap')}
            >
              <Map className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="flex gap-8">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-72 shrink-0">
          <div className="sticky top-24">
            <FilterSidebar />
          </div>
        </aside>

        {/* Mobile Filter Drawer */}
        {mobileFiltersOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className="absolute inset-0 bg-black/50" onClick={closeMobileFilters} />
            <div className="absolute right-0 top-0 bottom-0 w-80 max-w-full bg-white shadow-xl overflow-y-auto">
              <div className="flex items-center justify-between p-4 border-b">
                <h2 className="font-semibold text-gray-900">{t('filters.title')}</h2>
                <button onClick={closeMobileFilters} className="p-2 hover:bg-gray-100 rounded-lg">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="p-4">
                <FilterSidebar />
              </div>
            </div>
          </div>
        )}

        {/* Content */}
        <div className="flex-1 min-w-0">
          {viewMode === 'grid' ? (
            <PropertyGrid properties={properties} />
          ) : (
            <div className="h-[600px] rounded-xl overflow-hidden shadow-sm">
              <MapView properties={properties} className="!h-full" />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
