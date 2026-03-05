import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { Plus, Building2, CheckCircle, XCircle, Users } from 'lucide-react'
import toast from 'react-hot-toast'
import { usePropertyStore } from '../store/usePropertyStore'
import PropertyTable from '../components/admin/PropertyTable'
import ConfirmDialog from '../components/common/ConfirmDialog'

export default function AdminDashboard() {
  const { t } = useTranslation()
  const { properties, deleteProperty } = usePropertyStore()
  const [deleteId, setDeleteId] = useState(null)

  const available = properties.filter((p) => p.status === 'available').length
  const rented = properties.filter((p) => p.status === 'rented').length

  const handleDelete = async () => {
    try {
      await deleteProperty(deleteId)
      toast.success(t('admin.deleteSuccess'))
    } catch {
      toast.error('Error')
    } finally {
      setDeleteId(null)
    }
  }

  const owners = properties.filter((p) => p.owner).map((p) => p.owner?.id).filter((v, i, a) => a.indexOf(v) === i).length

  const stats = [
    { label: t('admin.properties'), value: properties.length, icon: Building2, color: 'bg-primary-100 text-primary-600' },
    { label: t('property.available'), value: available, icon: CheckCircle, color: 'bg-green-100 text-green-600' },
    { label: t('property.rented'), value: rented, icon: XCircle, color: 'bg-red-100 text-red-600' },
    { label: t('admin.users.owners'), value: owners, icon: Users, color: 'bg-blue-100 text-blue-600' },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center gap-4">
            <div className={`p-3 rounded-xl ${stat.color}`}>
              <stat.icon className="h-6 w-6" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
              <div className="text-sm text-gray-500">{stat.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-900">{t('admin.properties')}</h2>
        <Link
          to="/admin/new"
          className="flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium text-sm transition-colors"
        >
          <Plus className="h-4 w-4" />
          {t('admin.addProperty')}
        </Link>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <PropertyTable properties={properties} onDelete={(id) => setDeleteId(id)} />
      </div>

      {/* Delete confirm dialog */}
      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title={t('admin.delete')}
        message={t('admin.deleteWarning')}
        variant="danger"
        confirmLabel={t('admin.delete')}
      />
    </motion.div>
  )
}
