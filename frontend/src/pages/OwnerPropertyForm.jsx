import { useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useOwnerStore } from '../store/useOwnerStore'
import { createProperty, updateProperty } from '../services/api'
import PropertyForm from '../components/property/PropertyForm'

export default function OwnerPropertyForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { properties, fetchProperties } = useOwnerStore()

  const existingProperty = id ? properties.find((p) => p.id === id) : null

  useEffect(() => {
    if (id && properties.length === 0) {
      fetchProperties()
    }
  }, [id, properties.length, fetchProperties])

  const handleSave = async (propertyData, cityId, amenitiesMap) => {
    if (id) {
      return updateProperty(id, propertyData, cityId, amenitiesMap)
    }
    return createProperty(propertyData, cityId, amenitiesMap)
  }

  return (
    <PropertyForm
      existingProperty={existingProperty}
      onSave={handleSave}
      onNavigateBack={() => navigate('/owner')}
    />
  )
}
