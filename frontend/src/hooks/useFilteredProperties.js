import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { usePropertyStore } from '../store/usePropertyStore'
import { useDebounce } from './useDebounce'

export function useFilteredProperties() {
  const { i18n } = useTranslation()
  const lang = i18n.language === 'en' ? 'en' : 'fr'
  const { properties, searchQuery, filters, sortBy } = usePropertyStore()
  const debouncedSearch = useDebounce(searchQuery)

  return useMemo(() => {
    let result = [...properties]

    // Search
    if (debouncedSearch) {
      const q = debouncedSearch.toLowerCase()
      result = result.filter(
        (p) =>
          p.title[lang].toLowerCase().includes(q) ||
          p.description[lang].toLowerCase().includes(q) ||
          p.location.city.toLowerCase().includes(q) ||
          p.location.neighborhood.toLowerCase().includes(q)
      )
    }

    // Filters
    if (filters.listingType) {
      result = result.filter((p) => p.listingType === filters.listingType)
    }
    if (filters.type) {
      result = result.filter((p) => p.type === filters.type)
    }
    if (filters.city) {
      result = result.filter((p) => p.location.city === filters.city)
    }
    if (filters.minPrice > 0) {
      result = result.filter((p) => p.price >= filters.minPrice)
    }
    if (filters.maxPrice < Infinity) {
      result = result.filter((p) => p.price <= filters.maxPrice)
    }
    if (filters.rooms) {
      result = result.filter((p) => p.specs.rooms >= Number(filters.rooms))
    }
    if (filters.furnished === 'yes') {
      result = result.filter((p) => p.specs.furnished)
    } else if (filters.furnished === 'no') {
      result = result.filter((p) => !p.specs.furnished)
    }
    if (filters.status) {
      result = result.filter((p) => p.status === filters.status)
    }

    // Sort
    switch (sortBy) {
      case 'price-asc':
        result.sort((a, b) => a.price - b.price)
        break
      case 'price-desc':
        result.sort((a, b) => b.price - a.price)
        break
      case 'surface-desc':
        result.sort((a, b) => b.specs.surface - a.specs.surface)
        break
      case 'newest':
      default:
        result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        break
    }

    return result
  }, [properties, debouncedSearch, filters, sortBy, lang])
}
