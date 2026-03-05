import { create } from 'zustand'

export const useUIStore = create((set) => ({
  mobileMenuOpen: false,
  mobileFiltersOpen: false,
  modalOpen: null,
  modalData: null,

  toggleMobileMenu: () => set((s) => ({ mobileMenuOpen: !s.mobileMenuOpen })),
  closeMobileMenu: () => set({ mobileMenuOpen: false }),

  toggleMobileFilters: () => set((s) => ({ mobileFiltersOpen: !s.mobileFiltersOpen })),
  closeMobileFilters: () => set({ mobileFiltersOpen: false }),

  openModal: (name, data = null) => set({ modalOpen: name, modalData: data }),
  closeModal: () => set({ modalOpen: null, modalData: null }),
}))
