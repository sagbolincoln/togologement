export const PROPERTY_TYPES = ['apartment', 'house', 'room', 'studio', 'villa']

export const LISTING_TYPES = ['location', 'achat']

export const PROPERTY_STATUS = ['available', 'rented', 'sold']

export const SORT_OPTIONS = [
  { value: 'newest', labelKey: 'filters.newest' },
  { value: 'price-asc', labelKey: 'filters.priceAsc' },
  { value: 'price-desc', labelKey: 'filters.priceDesc' },
  { value: 'surface-desc', labelKey: 'filters.surfaceDesc' },
]

export const PRICE_RANGES = [
  { min: 0, max: 50000 },
  { min: 50000, max: 100000 },
  { min: 100000, max: 200000 },
  { min: 200000, max: 500000 },
  { min: 500000, max: Infinity },
]

export const MAP_CENTER = { lat: 6.1725, lng: 1.2314 } // Lomé, Togo
export const MAP_ZOOM = 13
