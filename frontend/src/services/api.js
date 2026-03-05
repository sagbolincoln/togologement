const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

// --- Token management ---

let token = localStorage.getItem('jwt_token')

export function setToken(newToken) {
  token = newToken
  if (newToken) {
    localStorage.setItem('jwt_token', newToken)
  } else {
    localStorage.removeItem('jwt_token')
  }
}

export function getToken() {
  return token
}

export function isAuthenticated() {
  return Boolean(token)
}

export function logout() {
  setToken(null)
}

// --- Fetch wrapper ---

async function apiFetch(path, options = {}) {
  const headers = {
    ...options.headers,
  }

  // Don't set Content-Type for FormData (browser sets it with boundary)
  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json'
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  })

  if (!response.ok) {
    // Auto-logout on expired/invalid token
    if (response.status === 401 && token) {
      logout()
      window.dispatchEvent(new Event('auth:expired'))
    }
    const error = new Error(`API error: ${response.status}`)
    error.status = response.status
    try {
      error.data = await response.json()
    } catch {
      // ignore parse errors
    }
    throw error
  }

  if (response.status === 204) return null
  return response.json()
}

// --- Normalizers: convert API format → frontend format ---

function normalizeProperty(apiProp) {
  // Handle API Platform's hydra format
  const cityObj = apiProp.city || {}
  const ownerObj = apiProp.owner || null

  return {
    id: String(apiProp.id),
    title: {
      fr: apiProp.titleFr || '',
      en: apiProp.titleEn || '',
    },
    description: {
      fr: apiProp.descriptionFr || '',
      en: apiProp.descriptionEn || '',
    },
    type: apiProp.type,
    status: apiProp.status,
    price: apiProp.price,
    currency: apiProp.currency || 'FCFA',
    location: {
      city: cityObj.name || '',
      cityId: cityObj.id || null,
      neighborhood: apiProp.neighborhood || '',
      address: apiProp.address || '',
      coordinates: {
        lat: parseFloat(apiProp.latitude) || 0,
        lng: parseFloat(apiProp.longitude) || 0,
      },
    },
    specs: {
      rooms: apiProp.rooms,
      bedrooms: apiProp.bedrooms,
      bathrooms: apiProp.bathrooms,
      surface: apiProp.surface,
      floor: apiProp.floor || 0,
      furnished: apiProp.furnished || false,
    },
    amenities: (apiProp.amenities || []).map((a) =>
      typeof a === 'string' ? a : a.code
    ),
    images: (apiProp.images || []).map((img, index) => {
      if (typeof img === 'string') return { id: null, url: img }
      // Build full URL for API-served images
      const baseUrl = import.meta.env.VITE_API_URL
        ? import.meta.env.VITE_API_URL.replace('/api', '')
        : 'http://localhost:8000'
      const imageUrl = img.url ? `${baseUrl}${img.url}` : img.filename ? `${baseUrl}/uploads/properties/${img.filename}` : ''
      return { id: img.id || null, url: imageUrl || '' }
    }),
    listingType: apiProp.listingType || 'location',
    negotiable: apiProp.negotiable || false,
    featured: apiProp.featured || false,
    contact: {
      name: apiProp.contactName || '',
      phone: apiProp.contactPhone || '',
      email: apiProp.contactEmail || '',
      whatsapp: apiProp.contactWhatsapp || '',
    },
    owner: ownerObj ? {
      id: ownerObj.id,
      name: ownerObj.name,
      email: ownerObj.email,
    } : null,
    viewCount: apiProp.viewCount || 0,
    contactCount: apiProp.contactCount || 0,
    createdAt: apiProp.createdAt
      ? new Date(apiProp.createdAt).toISOString().split('T')[0]
      : '',
  }
}

// Convert frontend format → API format for POST/PUT
function denormalizeProperty(frontendProp, cityId, amenitiesMap = {}) {
  return {
    titleFr: frontendProp.title?.fr || frontendProp.titleFr || '',
    titleEn: frontendProp.title?.en || frontendProp.titleEn || '',
    descriptionFr: frontendProp.description?.fr || frontendProp.descFr || '',
    descriptionEn: frontendProp.description?.en || frontendProp.descEn || '',
    type: frontendProp.type,
    status: frontendProp.status || 'available',
    price: Number(frontendProp.price),
    currency: frontendProp.currency || 'FCFA',
    city: `/api/cities/${cityId}`,
    neighborhood: frontendProp.neighborhood || frontendProp.location?.neighborhood || '',
    address: frontendProp.address || frontendProp.location?.address || '',
    latitude: String(frontendProp.latitude || frontendProp.location?.coordinates?.lat || 0),
    longitude: String(frontendProp.longitude || frontendProp.location?.coordinates?.lng || 0),
    rooms: Number(frontendProp.rooms || frontendProp.specs?.rooms || 1),
    bedrooms: Number(frontendProp.bedrooms || frontendProp.specs?.bedrooms || 1),
    bathrooms: Number(frontendProp.bathrooms || frontendProp.specs?.bathrooms || 1),
    surface: Number(frontendProp.surface || frontendProp.specs?.surface || 0),
    floor: Number(frontendProp.floor || frontendProp.specs?.floor || 0),
    furnished: Boolean(frontendProp.furnished ?? frontendProp.specs?.furnished ?? false),
    featured: Boolean(frontendProp.featured),
    listingType: frontendProp.listingType || 'location',
    negotiable: Boolean(frontendProp.negotiable),
    contactName: frontendProp.contactName || frontendProp.contact?.name || '',
    contactPhone: frontendProp.contactPhone || frontendProp.contact?.phone || '',
    contactEmail: frontendProp.contactEmail || frontendProp.contact?.email || '',
    contactWhatsapp: frontendProp.contactWhatsapp || frontendProp.contact?.whatsapp || '',
    amenities: (frontendProp.amenities || []).map((a) => {
      if (typeof a === 'string') {
        const id = amenitiesMap[a] || a
        return `/api/amenities/${id}`
      }
      return a
    }),
  }
}

// --- Properties API ---

export async function fetchProperties(params = {}) {
  const searchParams = new URLSearchParams()

  if (params.type) searchParams.set('type', params.type)
  if (params.city) searchParams.set('city.name', params.city)
  if (params.minPrice > 0) searchParams.set('price[gte]', params.minPrice)
  if (params.maxPrice && params.maxPrice < Infinity) searchParams.set('price[lte]', params.maxPrice)
  if (params.rooms) searchParams.set('rooms[gte]', params.rooms)
  if (params.furnished === 'yes') searchParams.set('furnished', 'true')
  else if (params.furnished === 'no') searchParams.set('furnished', 'false')
  if (params.listingType) searchParams.set('listingType', params.listingType)
  if (params.status) searchParams.set('status', params.status)
  if (params.featured !== undefined) searchParams.set('featured', params.featured)
  if (params.search) {
    searchParams.set('titleFr', params.search)
    searchParams.set('titleEn', params.search)
  }

  // Sorting
  if (params.sortBy) {
    switch (params.sortBy) {
      case 'price-asc':
        searchParams.set('order[price]', 'asc')
        break
      case 'price-desc':
        searchParams.set('order[price]', 'desc')
        break
      case 'surface-desc':
        searchParams.set('order[surface]', 'desc')
        break
      case 'newest':
      default:
        searchParams.set('order[createdAt]', 'desc')
        break
    }
  }

  if (params.page) searchParams.set('page', params.page)

  const query = searchParams.toString()
  const data = await apiFetch(`/properties${query ? '?' + query : ''}`)

  // API Platform returns hydra format
  const items = data['hydra:member'] || data.member || data
  return Array.isArray(items) ? items.map(normalizeProperty) : []
}

export async function fetchProperty(id) {
  const data = await apiFetch(`/properties/${id}`)
  return normalizeProperty(data)
}

export async function createProperty(propertyData, cityId, amenitiesMap = {}) {
  const body = denormalizeProperty(propertyData, cityId, amenitiesMap)
  const data = await apiFetch('/properties', {
    method: 'POST',
    body: JSON.stringify(body),
  })
  return normalizeProperty(data)
}

export async function updateProperty(id, propertyData, cityId, amenitiesMap = {}) {
  const body = denormalizeProperty(propertyData, cityId, amenitiesMap)
  const data = await apiFetch(`/properties/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/merge-patch+json' },
    body: JSON.stringify(body),
  })
  return normalizeProperty(data)
}

export async function deletePropertyApi(id) {
  await apiFetch(`/properties/${id}`, { method: 'DELETE' })
}

// --- Images API ---

export async function uploadPropertyImage(propertyId, file) {
  const formData = new FormData()
  formData.append('file', file)
  return apiFetch(`/properties/${propertyId}/images`, {
    method: 'POST',
    body: formData,
  })
}

export async function deletePropertyImage(imageId) {
  await apiFetch(`/property_images/${imageId}`, { method: 'DELETE' })
}

// --- Cities API ---

export async function fetchCities() {
  const data = await apiFetch('/cities')
  const items = data['hydra:member'] || data.member || data
  return Array.isArray(items)
    ? items.map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        coordinates: {
          lat: parseFloat(c.latitude),
          lng: parseFloat(c.longitude),
        },
      }))
    : []
}

// --- Amenities API ---

export async function fetchAmenities() {
  const data = await apiFetch('/amenities')
  const items = data['hydra:member'] || data.member || data
  return Array.isArray(items)
    ? items.map((a) => ({
        id: a.id,
        code: a.code,
        labelFr: a.labelFr,
        labelEn: a.labelEn,
        icon: a.icon,
      }))
    : []
}

// --- Auth API ---

export async function login(email, password) {
  const data = await apiFetch('/login_check', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
  if (data.token) {
    setToken(data.token)
  }
  return data
}

export async function register(name, email, phone, password) {
  const data = await apiFetch('/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, phone, password }),
  })
  return data
}

export async function fetchCurrentUser() {
  return apiFetch('/me')
}

// --- Owner API ---

export async function fetchOwnerProperties() {
  const data = await apiFetch('/owner/properties')
  return Array.isArray(data) ? data.map(normalizeProperty) : []
}

// --- Admin Users API ---

export async function fetchUsers() {
  return apiFetch('/admin/users')
}

export async function toggleUserActive(userId) {
  return apiFetch(`/admin/users/${userId}/toggle-active`, { method: 'PATCH' })
}

// --- View Tracking ---

export async function trackPropertyView(propertyId) {
  try {
    return await apiFetch(`/properties/${propertyId}/view`, { method: 'POST' })
  } catch {
    // Silently fail - view tracking is non-critical
    return null
  }
}

// --- Contact API ---

export async function sendContact({ name, email, phone, message, propertyId }) {
  return apiFetch('/contact', {
    method: 'POST',
    body: JSON.stringify({ name, email, phone, message, propertyId }),
  })
}

// --- Rental Requests API ---

export async function createRentalRequest({ propertyId, occupants, profession, hasPets, moveReason, message, desiredMoveInDate, duration }) {
  return apiFetch('/rental-requests', {
    method: 'POST',
    body: JSON.stringify({ propertyId, occupants, profession, hasPets, moveReason, message, desiredMoveInDate, duration }),
  })
}

export async function fetchTenantRequests() {
  return apiFetch('/rental-requests/tenant')
}

export async function fetchOwnerRequests() {
  return apiFetch('/rental-requests/owner')
}

export async function fetchRentalRequest(id) {
  return apiFetch(`/rental-requests/${id}`)
}

export async function acceptRentalRequest(id) {
  return apiFetch(`/rental-requests/${id}/accept`, { method: 'PATCH' })
}

export async function rejectRentalRequest(id, reason) {
  return apiFetch(`/rental-requests/${id}/reject`, {
    method: 'PATCH',
    body: JSON.stringify({ rejectionReason: reason }),
  })
}

export async function cancelRentalRequest(id) {
  return apiFetch(`/rental-requests/${id}/cancel`, { method: 'PATCH' })
}

// --- Contracts API ---

export async function fetchTenantContracts() {
  return apiFetch('/contracts/tenant')
}

export async function fetchOwnerContracts() {
  return apiFetch('/contracts/owner')
}

export async function fetchContract(id) {
  return apiFetch(`/contracts/${id}`)
}

export async function signContract(id) {
  return apiFetch(`/contracts/${id}/sign`, { method: 'PATCH' })
}

export async function downloadContractPdf(id) {
  const headers = {}
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }
  const response = await fetch(`${API_BASE}/contracts/${id}/pdf`, { headers })
  if (!response.ok) throw new Error('Failed to download PDF')
  const blob = await response.blob()
  const url = window.URL.createObjectURL(blob)
  try {
    const a = document.createElement('a')
    a.href = url
    a.download = `contrat_${id}.pdf`
    document.body.appendChild(a)
    a.click()
    a.remove()
  } finally {
    window.URL.revokeObjectURL(url)
  }
}

export async function updateContractPayment(id, { paymentMethod, paymentStatus }) {
  return apiFetch(`/contracts/${id}/payment`, {
    method: 'PATCH',
    body: JSON.stringify({ paymentMethod, paymentStatus }),
  })
}
