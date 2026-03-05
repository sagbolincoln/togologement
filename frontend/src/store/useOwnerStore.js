import { create } from 'zustand'
import { fetchOwnerProperties, deletePropertyApi } from '../services/api'

export const useOwnerStore = create((set, get) => ({
  properties: [],
  loading: false,
  error: null,

  fetchProperties: async () => {
    set({ loading: true, error: null })
    try {
      const properties = await fetchOwnerProperties()
      set({ properties, loading: false })
    } catch (err) {
      set({ error: err.message, loading: false })
    }
  },

  deleteProperty: async (id) => {
    await deletePropertyApi(id)
    set({ properties: get().properties.filter((p) => p.id !== String(id)) })
  },

  get stats() {
    const props = get().properties
    return {
      total: props.length,
      available: props.filter((p) => p.status === 'available').length,
      rented: props.filter((p) => p.status === 'rented').length,
      totalViews: props.reduce((sum, p) => sum + (p.viewCount || 0), 0),
      totalContacts: props.reduce((sum, p) => sum + (p.contactCount || 0), 0),
    }
  },
}))
