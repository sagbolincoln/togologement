import { create } from 'zustand'
import { login as apiLogin, logout as apiLogout, setToken, getToken, fetchCurrentUser, register as apiRegister } from '../services/api'

export const useAuthStore = create((set, get) => ({
  user: null,
  role: null, // 'admin' | 'owner' | null
  loading: true,

  initialize: async () => {
    const token = getToken()
    if (!token) {
      set({ user: null, role: null, loading: false })
      return
    }

    try {
      const user = await fetchCurrentUser()
      const role = user.roles.includes('ROLE_ADMIN')
        ? 'admin'
        : user.roles.includes('ROLE_OWNER')
          ? 'owner'
          : 'tenant'
      set({ user, role, loading: false })
    } catch {
      apiLogout()
      set({ user: null, role: null, loading: false })
    }
  },

  login: async (email, password) => {
    const data = await apiLogin(email, password)
    if (!data.token) throw new Error('No token received')

    const user = await fetchCurrentUser()
    const role = user.roles.includes('ROLE_ADMIN')
      ? 'admin'
      : user.roles.includes('ROLE_OWNER')
        ? 'owner'
        : 'tenant'
    set({ user, role, loading: false })
    return role
  },

  register: async (name, email, phone, password) => {
    await apiRegister(name, email, phone, password)
    // Auto-login after registration
    return get().login(email, password)
  },

  logout: () => {
    apiLogout()
    set({ user: null, role: null, loading: false })
  },
}))

// Auto-logout when JWT expires (401 detected by apiFetch)
window.addEventListener('auth:expired', () => {
  useAuthStore.getState().logout()
})
