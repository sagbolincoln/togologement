import { create } from 'zustand'
import {
  fetchTenantRequests,
  fetchOwnerRequests,
  createRentalRequest,
  acceptRentalRequest,
  rejectRentalRequest,
  cancelRentalRequest,
  fetchTenantContracts,
  fetchOwnerContracts,
  signContract,
  updateContractPayment,
} from '../services/api'

export const useRentalStore = create((set, get) => ({
  tenantRequests: [],
  ownerRequests: [],
  tenantContracts: [],
  ownerContracts: [],
  loading: false,
  error: null,

  fetchTenantRequests: async () => {
    set({ loading: true, error: null })
    try {
      const tenantRequests = await fetchTenantRequests()
      set({ tenantRequests, loading: false })
    } catch (err) {
      set({ error: err.message, loading: false })
    }
  },

  fetchOwnerRequests: async () => {
    set({ loading: true, error: null })
    try {
      const ownerRequests = await fetchOwnerRequests()
      set({ ownerRequests, loading: false })
    } catch (err) {
      set({ error: err.message, loading: false })
    }
  },

  createRequest: async (data) => {
    const result = await createRentalRequest(data)
    // Refresh tenant requests
    const tenantRequests = await fetchTenantRequests()
    set({ tenantRequests })
    return result
  },

  acceptRequest: async (id) => {
    const result = await acceptRentalRequest(id)
    const ownerRequests = await fetchOwnerRequests()
    const ownerContracts = await fetchOwnerContracts()
    set({ ownerRequests, ownerContracts })
    return result
  },

  rejectRequest: async (id, reason) => {
    const result = await rejectRentalRequest(id, reason)
    const ownerRequests = await fetchOwnerRequests()
    set({ ownerRequests })
    return result
  },

  cancelRequest: async (id) => {
    const result = await cancelRentalRequest(id)
    const tenantRequests = await fetchTenantRequests()
    set({ tenantRequests })
    return result
  },

  fetchTenantContracts: async () => {
    set({ loading: true, error: null })
    try {
      const tenantContracts = await fetchTenantContracts()
      set({ tenantContracts, loading: false })
    } catch (err) {
      set({ error: err.message, loading: false })
    }
  },

  fetchOwnerContracts: async () => {
    set({ loading: true, error: null })
    try {
      const ownerContracts = await fetchOwnerContracts()
      set({ ownerContracts, loading: false })
    } catch (err) {
      set({ error: err.message, loading: false })
    }
  },

  signContract: async (id) => {
    const result = await signContract(id)
    const tenantContracts = await fetchTenantContracts()
    set({ tenantContracts })
    return result
  },

  updatePayment: async (id, paymentData) => {
    const result = await updateContractPayment(id, paymentData)
    const ownerContracts = await fetchOwnerContracts()
    set({ ownerContracts })
    return result
  },

  get pendingOwnerRequests() {
    return get().ownerRequests.filter((r) => r.status === 'pending').length
  },

  get activeContracts() {
    return get().tenantContracts.filter((c) => c.status === 'active' || c.status === 'signed').length
  },
}))
