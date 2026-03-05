import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { motion } from 'motion/react'
import toast from 'react-hot-toast'
import { Users, Shield, Building2 } from 'lucide-react'
import { fetchUsers, toggleUserActive } from '../services/api'
import { cn } from '../utils/cn'

export default function AdminUsers() {
  const { t } = useTranslation()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadUsers()
  }, [])

  const loadUsers = async () => {
    try {
      const data = await fetchUsers()
      setUsers(data)
    } catch {
      toast.error('Erreur lors du chargement des utilisateurs')
    } finally {
      setLoading(false)
    }
  }

  const handleToggle = async (userId) => {
    try {
      const result = await toggleUserActive(userId)
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, active: result.active } : u))
      )
      toast.success(result.active ? t('admin.users.activated') : t('admin.users.deactivated'))
    } catch {
      toast.error('Erreur')
    }
  }

  const owners = users.filter((u) => u.roles.includes('ROLE_OWNER'))
  const admins = users.filter((u) => u.roles.includes('ROLE_ADMIN'))

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-primary-100 text-primary-600">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-gray-900">{users.length}</div>
            <div className="text-sm text-gray-500">{t('admin.users.total')}</div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-blue-100 text-blue-600">
            <Building2 className="h-6 w-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-gray-900">{owners.length}</div>
            <div className="text-sm text-gray-500">{t('admin.users.owners')}</div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-purple-100 text-purple-600">
            <Shield className="h-6 w-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-gray-900">{admins.length}</div>
            <div className="text-sm text-gray-500">{t('admin.users.admins')}</div>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-6">{t('admin.users.title')}</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="pb-3 pr-4 text-sm font-semibold text-gray-600">{t('auth.name')}</th>
                <th className="pb-3 pr-4 text-sm font-semibold text-gray-600">Email</th>
                <th className="pb-3 pr-4 text-sm font-semibold text-gray-600 hidden sm:table-cell">{t('admin.users.role')}</th>
                <th className="pb-3 pr-4 text-sm font-semibold text-gray-600 hidden md:table-cell">{t('admin.properties')}</th>
                <th className="pb-3 pr-4 text-sm font-semibold text-gray-600 hidden lg:table-cell">{t('admin.users.joined')}</th>
                <th className="pb-3 text-sm font-semibold text-gray-600">{t('admin.users.status')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                  <td className="py-3 pr-4">
                    <span className="font-medium text-gray-900">{user.name || '-'}</span>
                  </td>
                  <td className="py-3 pr-4">
                    <span className="text-sm text-gray-600">{user.email}</span>
                  </td>
                  <td className="py-3 pr-4 hidden sm:table-cell">
                    <span
                      className={cn(
                        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
                        user.roles.includes('ROLE_ADMIN')
                          ? 'bg-purple-100 text-purple-700'
                          : 'bg-blue-100 text-blue-700'
                      )}
                    >
                      {user.roles.includes('ROLE_ADMIN') ? 'Admin' : t('admin.users.owner')}
                    </span>
                  </td>
                  <td className="py-3 pr-4 hidden md:table-cell">
                    <span className="text-sm text-gray-600">{user.propertyCount || 0}</span>
                  </td>
                  <td className="py-3 pr-4 hidden lg:table-cell">
                    <span className="text-sm text-gray-600">{user.createdAt || '-'}</span>
                  </td>
                  <td className="py-3">
                    {user.roles.includes('ROLE_ADMIN') ? (
                      <span className="text-xs text-gray-400">-</span>
                    ) : (
                      <button
                        onClick={() => handleToggle(user.id)}
                        className={cn(
                          'relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none',
                          user.active ? 'bg-green-500' : 'bg-gray-300'
                        )}
                      >
                        <span
                          className={cn(
                            'inline-block h-4 w-4 transform rounded-full bg-white transition-transform',
                            user.active ? 'translate-x-6' : 'translate-x-1'
                          )}
                        />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  )
}
