import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Edit, Trash2, Eye } from 'lucide-react'
import { formatPrice } from '../../utils/formatPrice'
import { cn } from '../../utils/cn'

export default function PropertyTable({ properties, onDelete, basePath = '/admin' }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language === 'en' ? 'en' : 'fr'

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-gray-200">
            <th className="pb-3 pr-4 text-sm font-semibold text-gray-600">Image</th>
            <th className="pb-3 pr-4 text-sm font-semibold text-gray-600">{t('admin.form.titleFr')}</th>
            <th className="pb-3 pr-4 text-sm font-semibold text-gray-600 hidden md:table-cell">{t('filters.type')}</th>
            <th className="pb-3 pr-4 text-sm font-semibold text-gray-600 hidden sm:table-cell">{t('filters.city')}</th>
            <th className="pb-3 pr-4 text-sm font-semibold text-gray-600">{t('admin.form.price')}</th>
            <th className="pb-3 pr-4 text-sm font-semibold text-gray-600 hidden lg:table-cell">{t('admin.form.status')}</th>
            <th className="pb-3 text-sm font-semibold text-gray-600">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {properties.map((property) => (
            <tr key={property.id} className="hover:bg-gray-50 transition-colors">
              <td className="py-3 pr-4">
                <img
                  src={property.images[0]?.url || property.images[0]}
                  alt=""
                  className="w-16 h-12 object-cover rounded-lg"
                />
              </td>
              <td className="py-3 pr-4">
                <div className="font-medium text-gray-900 line-clamp-1">
                  {property.title[lang]}
                </div>
              </td>
              <td className="py-3 pr-4 hidden md:table-cell">
                <span className="text-sm text-gray-600">{t(`types.${property.type}`)}</span>
              </td>
              <td className="py-3 pr-4 hidden sm:table-cell">
                <span className="text-sm text-gray-600">{property.location.city}</span>
              </td>
              <td className="py-3 pr-4">
                <span className="font-semibold text-primary-600">
                  {formatPrice(property.price)}
                </span>
              </td>
              <td className="py-3 pr-4 hidden lg:table-cell">
                <span
                  className={cn(
                    'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
                    property.status === 'available'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-red-100 text-red-700'
                  )}
                >
                  {t(`property.${property.status}`)}
                </span>
              </td>
              <td className="py-3">
                <div className="flex items-center gap-2">
                  <Link
                    to={`/property/${property.id}`}
                    className="p-2 text-gray-500 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                    title="View"
                  >
                    <Eye className="h-4 w-4" />
                  </Link>
                  <Link
                    to={`${basePath}/edit/${property.id}`}
                    className="p-2 text-gray-500 hover:text-accent-600 hover:bg-accent-50 rounded-lg transition-colors"
                    title="Edit"
                  >
                    <Edit className="h-4 w-4" />
                  </Link>
                  <button
                    onClick={() => onDelete(property.id)}
                    className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
