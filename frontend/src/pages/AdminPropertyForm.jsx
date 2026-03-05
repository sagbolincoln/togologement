import { useParams, useNavigate } from 'react-router-dom'
import { usePropertyStore } from '../store/usePropertyStore'
import PropertyForm from '../components/property/PropertyForm'

export default function AdminPropertyForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { getPropertyById, addProperty, updateProperty } = usePropertyStore()

  const existingProperty = id ? getPropertyById(id) : null

  const handleSave = async (propertyData, cityId, amenitiesMap) => {
    if (id) {
      return updateProperty(id, propertyData)
    }
    return addProperty(propertyData)
  }

  return (
    <PropertyForm
      existingProperty={existingProperty}
      onSave={handleSave}
      onNavigateBack={() => navigate('/admin')}
      showFeatured
    />
  )
}
