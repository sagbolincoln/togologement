import { useTranslation } from 'react-i18next'
import { motion } from 'motion/react'
import { useFilteredProperties } from '../hooks/useFilteredProperties'
import MapView from '../components/map/MapView'
import SearchInput from '../components/filters/SearchInput'
import SortDropdown from '../components/filters/SortDropdown'
import { usePropertyStore } from '../store/usePropertyStore'
import { PROPERTY_TYPES } from '../utils/constants'
import { cities } from '../data/cities'

export default function MapPage() {
  const { t } = useTranslation()
  const properties = useFilteredProperties()
  const { filters, setFilter } = usePropertyStore()

  return (
    <div className="h-[calc(100vh-64px)] flex flex-col">
      {/* Top bar with filters */}
      <div className="bg-white border-b border-gray-200 px-4 py-3">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center gap-3">
          <div className="flex-1 min-w-[200px]">
            <SearchInput />
          </div>
          <select
            value={filters.type}
            onChange={(e) => setFilter('type', e.target.value)}
            className="px-3 py-2.5 border border-gray-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          >
            <option value="">{t('filters.allTypes')}</option>
            {PROPERTY_TYPES.map((type) => (
              <option key={type} value={type}>{t(`types.${type}`)}</option>
            ))}
          </select>
          <select
            value={filters.city}
            onChange={(e) => setFilter('city', e.target.value)}
            className="px-3 py-2.5 border border-gray-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          >
            <option value="">{t('filters.allCities')}</option>
            {cities.map((city) => (
              <option key={city.id} value={city.name}>{city.name}</option>
            ))}
          </select>
          <div className="text-sm text-gray-500">
            {properties.length} {t('home.statsProperties').toLowerCase()}
          </div>
        </div>
      </div>

      {/* Full screen map */}
      <div className="flex-1">
        <MapView properties={properties} className="!h-full !rounded-none" />
      </div>
    </div>
  )
}
