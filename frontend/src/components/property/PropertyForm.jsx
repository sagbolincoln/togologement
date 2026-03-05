import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useForm } from 'react-hook-form'
import { motion } from 'motion/react'
import toast from 'react-hot-toast'
import { Save, ArrowLeft, Upload, X } from 'lucide-react'
import { PROPERTY_TYPES, PROPERTY_STATUS, LISTING_TYPES } from '../../utils/constants'
import { cities as staticCities } from '../../data/cities'
import { amenitiesList } from '../../data/amenities'
import { fetchCities, fetchAmenities, uploadPropertyImage, deletePropertyImage, isAuthenticated } from '../../services/api'

/**
 * Shared property form used by both Admin and Owner property pages.
 * @param {Object} props
 * @param {Object|null} props.existingProperty - Property to edit (null for creation)
 * @param {Function} props.onSave - async (propertyData, cityId, amenitiesMap) => savedProperty
 * @param {Function} props.onNavigateBack - () => void
 * @param {boolean} props.showFeatured - Whether to show the "featured" checkbox (admin only)
 */
export default function PropertyForm({ existingProperty, onSave, onNavigateBack, showFeatured = false }) {
  const { t } = useTranslation()
  const [cities, setCities] = useState(staticCities)
  const [amenitiesMap, setAmenitiesMap] = useState({})
  const [imageFiles, setImageFiles] = useState([])
  const [imagePreviews, setImagePreviews] = useState([])
  const [existingImages, setExistingImages] = useState(existingProperty?.images || [])
  const [submitting, setSubmitting] = useState(false)

  const isEditing = Boolean(existingProperty)

  useEffect(() => {
    fetchCities()
      .then((apiCities) => {
        if (apiCities.length > 0) setCities(apiCities)
      })
      .catch(() => {})
    fetchAmenities()
      .then((amenities) => {
        const map = {}
        amenities.forEach((a) => { map[a.code] = a.id })
        setAmenitiesMap(map)
      })
      .catch(() => {})
  }, [])

  // Cleanup object URLs on unmount
  useEffect(() => {
    return () => {
      imagePreviews.forEach((url) => URL.revokeObjectURL(url))
    }
  }, [imagePreviews])

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: existingProperty
      ? {
          titleFr: existingProperty.title.fr,
          titleEn: existingProperty.title.en,
          descFr: existingProperty.description.fr,
          descEn: existingProperty.description.en,
          type: existingProperty.type,
          listingType: existingProperty.listingType || 'location',
          negotiable: existingProperty.negotiable || false,
          status: existingProperty.status,
          price: existingProperty.price,
          city: existingProperty.location.city,
          neighborhood: existingProperty.location.neighborhood,
          address: existingProperty.location.address,
          rooms: existingProperty.specs.rooms,
          bedrooms: existingProperty.specs.bedrooms,
          bathrooms: existingProperty.specs.bathrooms,
          surface: existingProperty.specs.surface,
          floor: existingProperty.specs.floor,
          furnished: existingProperty.specs.furnished,
          featured: existingProperty.featured,
          amenities: existingProperty.amenities,
          contactName: existingProperty.contact.name,
          contactPhone: existingProperty.contact.phone,
          contactEmail: existingProperty.contact.email,
          contactWhatsapp: existingProperty.contact.whatsapp,
        }
      : {
          type: 'apartment',
          listingType: 'location',
          negotiable: false,
          status: 'available',
          furnished: false,
          featured: false,
          amenities: [],
        },
  })

  const onSubmit = async (data) => {
    setSubmitting(true)
    const cityData = cities.find((c) => c.name === data.city) || cities[0]

    const property = {
      title: { fr: data.titleFr, en: data.titleEn },
      description: { fr: data.descFr, en: data.descEn },
      type: data.type,
      listingType: data.listingType || 'location',
      negotiable: Boolean(data.negotiable),
      status: data.status,
      price: Number(data.price),
      currency: 'FCFA',
      cityId: cityData.id,
      latitude: String(cityData.coordinates.lat),
      longitude: String(cityData.coordinates.lng),
      neighborhood: data.neighborhood,
      address: data.address,
      rooms: Number(data.rooms),
      bedrooms: Number(data.bedrooms),
      bathrooms: Number(data.bathrooms),
      surface: Number(data.surface),
      floor: Number(data.floor) || 0,
      furnished: Boolean(data.furnished),
      featured: showFeatured ? Boolean(data.featured) : false,
      amenities: data.amenities || [],
      contactName: data.contactName,
      contactPhone: data.contactPhone,
      contactEmail: data.contactEmail,
      contactWhatsapp: data.contactWhatsapp,
    }

    try {
      const savedProperty = await onSave(property, cityData.id, amenitiesMap)

      // Upload new images if any
      if (imageFiles.length > 0 && savedProperty?.id && isAuthenticated()) {
        for (const file of imageFiles) {
          try {
            await uploadPropertyImage(savedProperty.id, file)
          } catch {
            toast.error(`${t('admin.form.imageUploadError')}: ${file.name}`)
          }
        }
      }

      toast.success(t('admin.saveSuccess'))
      onNavigateBack()
    } catch {
      toast.error(t('admin.form.saveError'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleImageSelect = (e) => {
    const files = Array.from(e.target.files)
    setImageFiles((prev) => [...prev, ...files])
    const newPreviews = files.map((f) => URL.createObjectURL(f))
    setImagePreviews((prev) => [...prev, ...newPreviews])
  }

  const removeImageFile = (index) => {
    URL.revokeObjectURL(imagePreviews[index])
    setImageFiles((prev) => prev.filter((_, i) => i !== index))
    setImagePreviews((prev) => prev.filter((_, i) => i !== index))
  }

  const removeExistingImage = async (index) => {
    const img = existingImages[index]
    if (img?.id) {
      try {
        await deletePropertyImage(img.id)
        setExistingImages((prev) => prev.filter((_, i) => i !== index))
        toast.success(t('admin.deleteSuccess'))
      } catch {
        toast.error(t('admin.form.imageUploadError'))
      }
    }
  }

  const inputClass = 'w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-shadow'
  const labelClass = 'block text-sm font-medium text-gray-700 mb-1'
  const errorClass = 'text-red-500 text-xs mt-1'

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={onNavigateBack}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h2 className="text-xl font-bold text-gray-900">
          {isEditing ? t('admin.editProperty') : t('owner.addProperty')}
        </h2>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="space-y-8">
          {/* Titles */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">{t('admin.form.titleAndDesc')}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>{t('admin.form.titleFr')} *</label>
                <input {...register('titleFr', { required: true })} className={inputClass} />
                {errors.titleFr && <p className={errorClass}>{t('admin.form.required')}</p>}
              </div>
              <div>
                <label className={labelClass}>{t('admin.form.titleEn')} *</label>
                <input {...register('titleEn', { required: true })} className={inputClass} />
                {errors.titleEn && <p className={errorClass}>{t('admin.form.required')}</p>}
              </div>
              <div>
                <label className={labelClass}>{t('admin.form.descFr')} *</label>
                <textarea {...register('descFr', { required: true })} rows={4} className={inputClass} />
                {errors.descFr && <p className={errorClass}>{t('admin.form.required')}</p>}
              </div>
              <div>
                <label className={labelClass}>{t('admin.form.descEn')} *</label>
                <textarea {...register('descEn', { required: true })} rows={4} className={inputClass} />
                {errors.descEn && <p className={errorClass}>{t('admin.form.required')}</p>}
              </div>
            </div>
          </div>

          {/* Type, Status, Price */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">{t('property.details')}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className={labelClass}>{t('admin.form.type')}</label>
                <select {...register('type')} className={inputClass}>
                  {PROPERTY_TYPES.map((type) => (
                    <option key={type} value={type}>{t(`types.${type}`)}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>{t('admin.form.listingType')}</label>
                <select {...register('listingType')} className={inputClass}>
                  {LISTING_TYPES.map((lt) => (
                    <option key={lt} value={lt}>{t(`listingType.${lt}`)}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>{t('admin.form.status')}</label>
                <select {...register('status')} className={inputClass}>
                  {PROPERTY_STATUS.map((status) => (
                    <option key={status} value={status}>{t(`property.${status}`)}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>{t('admin.form.price')} *</label>
                <input type="number" {...register('price', { required: true, min: 1 })} className={inputClass} />
                {errors.price && <p className={errorClass}>{t('admin.form.required')}</p>}
              </div>
            </div>
            <div className="flex items-center gap-6 mt-3">
              {showFeatured && (
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" {...register('featured')} className="w-4 h-4 rounded text-primary-600 focus:ring-primary-500" />
                  <span className="text-sm text-gray-700">{t('admin.form.featured')}</span>
                </label>
              )}
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" {...register('furnished')} className="w-4 h-4 rounded text-primary-600 focus:ring-primary-500" />
                <span className="text-sm text-gray-700">{t('admin.form.furnished')}</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" {...register('negotiable')} className="w-4 h-4 rounded text-amber-600 focus:ring-amber-500" />
                <span className="text-sm text-gray-700">{t('admin.form.negotiable')}</span>
              </label>
            </div>
          </div>

          {/* Location */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">{t('property.location')}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className={labelClass}>{t('admin.form.city')} *</label>
                <select {...register('city', { required: true })} className={inputClass}>
                  <option value="">--</option>
                  {cities.map((city) => (
                    <option key={city.id || city.slug} value={city.name}>{city.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>{t('admin.form.neighborhood')}</label>
                <input {...register('neighborhood')} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>{t('admin.form.address')}</label>
                <input {...register('address')} className={inputClass} />
              </div>
            </div>
          </div>

          {/* Specs */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">{t('admin.form.specs')}</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
              <div>
                <label className={labelClass}>{t('admin.form.rooms')} *</label>
                <input type="number" {...register('rooms', { required: true, min: 1 })} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>{t('admin.form.bedrooms')} *</label>
                <input type="number" {...register('bedrooms', { required: true, min: 0 })} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>{t('admin.form.bathrooms')} *</label>
                <input type="number" {...register('bathrooms', { required: true, min: 0 })} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>{t('admin.form.surface')} *</label>
                <input type="number" {...register('surface', { required: true, min: 1 })} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>{t('admin.form.floor')}</label>
                <input type="number" {...register('floor')} className={inputClass} />
              </div>
            </div>
          </div>

          {/* Amenities */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">{t('admin.form.amenities')}</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {amenitiesList.map((amenity) => (
                <label key={amenity} className="flex items-center gap-2 cursor-pointer p-2 hover:bg-gray-50 rounded-lg">
                  <input
                    type="checkbox"
                    value={amenity}
                    {...register('amenities')}
                    className="w-4 h-4 rounded text-primary-600 focus:ring-primary-500"
                  />
                  <span className="text-sm text-gray-700">{t(`amenities.${amenity}`)}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Images Upload */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">{t('admin.form.images')}</h3>

            {existingImages.length > 0 && (
              <div className="flex gap-3 flex-wrap mb-4">
                {existingImages.map((img, i) => (
                  <div key={img.id || i} className="relative group">
                    <img src={img.url || img} alt="" className="w-24 h-18 object-cover rounded-lg border" />
                    {img.id && (
                      <button
                        type="button"
                        onClick={() => removeExistingImage(i)}
                        className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 px-4 py-2 border border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-primary-500 hover:bg-primary-50 transition-colors">
                <Upload className="h-4 w-4 text-gray-500" />
                <span className="text-sm text-gray-600">{t('admin.form.addImages')}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  multiple
                  onChange={handleImageSelect}
                  className="hidden"
                />
              </label>
            </div>

            {imagePreviews.length > 0 && (
              <div className="flex gap-3 flex-wrap mt-3">
                {imagePreviews.map((previewUrl, i) => (
                  <div key={i} className="relative">
                    <img
                      src={previewUrl}
                      alt=""
                      className="w-24 h-18 object-cover rounded-lg border"
                    />
                    <button
                      type="button"
                      onClick={() => removeImageFile(i)}
                      className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">{t('admin.form.contactSection')}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>{t('admin.form.contactName')}</label>
                <input {...register('contactName')} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>{t('admin.form.contactPhone')}</label>
                <input {...register('contactPhone')} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>{t('admin.form.contactEmail')}</label>
                <input type="email" {...register('contactEmail')} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>{t('admin.form.contactWhatsapp')}</label>
                <input {...register('contactWhatsapp')} className={inputClass} />
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 mt-8 pt-6 border-t border-gray-200">
          <button
            type="button"
            onClick={onNavigateBack}
            className="px-6 py-2.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            {t('admin.form.cancel')}
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="flex items-center gap-2 px-6 py-2.5 bg-primary-600 hover:bg-primary-700 disabled:bg-primary-400 text-white rounded-lg text-sm font-medium transition-colors"
          >
            <Save className="h-4 w-4" />
            {t('admin.form.save')}
          </button>
        </div>
      </form>
    </motion.div>
  )
}
