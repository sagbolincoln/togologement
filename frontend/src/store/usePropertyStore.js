import { create } from 'zustand'
import { properties as initialProperties } from '../data/properties'
import {
  fetchProperties,
  fetchProperty,
  createProperty as createPropertyApi,
  updateProperty as updatePropertyApi,
  deletePropertyApi,
  fetchAmenities,
  isAuthenticated,
} from '../services/api'

// Cache amenities code→id map
let amenitiesMapCache = null
async function getAmenitiesMap() {
  if (amenitiesMapCache) return amenitiesMapCache
  try {
    const amenities = await fetchAmenities()
    amenitiesMapCache = {}
    amenities.forEach((a) => { amenitiesMapCache[a.code] = a.id })
    return amenitiesMapCache
  } catch {
    return {}
  }
}

// API availability: resolved once during initialize()
let useApi = false

export const usePropertyStore = create((set, get) => ({
  properties: initialProperties,
  loading: false,
  error: null,
  initialized: false,
  searchQuery: '',
  filters: {
    type: '',
    listingType: '',
    city: '',
    minPrice: 0,
    maxPrice: Infinity,
    rooms: '',
    furnished: '',
    status: '',
  },
  sortBy: 'newest',

  // Initialize: try API, fall back to static data
  initialize: async () => {
    if (get().initialized) return
    set({ loading: true })
    try {
      const apiUrl = (import.meta.env.VITE_API_URL || 'http://localhost:8000/api') + '/properties?page=1'
      const res = await fetch(apiUrl, { method: 'HEAD' })
      useApi = res.ok
      if (useApi) {
        const properties = await fetchProperties({ sortBy: 'newest' })
        set({ properties, initialized: true, loading: false })
      } else {
        set({ initialized: true, loading: false })
      }
    } catch {
      useApi = false
      set({ initialized: true, loading: false })
    }
  },

  // Fetch from API with current filters
  fetchFromApi: async () => {
    if (!useApi) return
    const { searchQuery, filters, sortBy } = get()
    set({ loading: true })
    try {
      const properties = await fetchProperties({
        ...filters,
        search: searchQuery || undefined,
        sortBy,
      })
      set({ properties, loading: false })
    } catch {
      set({ loading: false })
    }
  },

  setSearchQuery: (query) => set({ searchQuery: query }),

  setFilter: (key, value) =>
    set((state) => ({
      filters: { ...state.filters, [key]: value },
    })),

  resetFilters: () =>
    set({
      searchQuery: '',
      filters: {
        type: '',
        listingType: '',
        city: '',
        minPrice: 0,
        maxPrice: Infinity,
        rooms: '',
        furnished: '',
        status: '',
      },
      sortBy: 'newest',
    }),

  setSortBy: (sortBy) => set({ sortBy }),

  getPropertyById: (id) => get().properties.find((p) => String(p.id) === String(id)),

  getPropertyByIdAsync: async (id) => {
    const local = get().properties.find((p) => String(p.id) === String(id))
    if (local) return local
    if (useApi) {
      try {
        return await fetchProperty(id)
      } catch {
        return null
      }
    }
    return null
  },

  getFeaturedProperties: () => get().properties.filter((p) => p.featured),

  addProperty: async (property) => {
    if (useApi && isAuthenticated()) {
      const amenitiesMap = await getAmenitiesMap()
      const created = await createPropertyApi(property, property.cityId, amenitiesMap)
      set((state) => ({ properties: [created, ...state.properties] }))
      return created
    }
    const newProp = {
      ...property,
      id: String(Date.now()),
      createdAt: new Date().toISOString().split('T')[0],
    }
    set((state) => ({ properties: [newProp, ...state.properties] }))
    return newProp
  },

  updateProperty: async (id, updates) => {
    if (useApi && isAuthenticated()) {
      const amenitiesMap = await getAmenitiesMap()
      const updated = await updatePropertyApi(id, updates, updates.cityId, amenitiesMap)
      set((state) => ({
        properties: state.properties.map((p) =>
          String(p.id) === String(id) ? updated : p
        ),
      }))
      return updated
    }
    set((state) => ({
      properties: state.properties.map((p) =>
        String(p.id) === String(id) ? { ...p, ...updates } : p
      ),
    }))
  },

  deleteProperty: async (id) => {
    if (useApi && isAuthenticated()) {
      await deletePropertyApi(id)
    }
    set((state) => ({
      properties: state.properties.filter((p) => String(p.id) !== String(id)),
    }))
  },
}))
