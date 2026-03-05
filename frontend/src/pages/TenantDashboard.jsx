import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { motion } from 'motion/react'
import { ClipboardList, CheckCircle, XCircle, Clock, Ban, Users, Briefcase, PawPrint, HelpCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import { useRentalStore } from '../store/useRentalStore'
import ConfirmDialog from '../components/common/ConfirmDialog'
import { cn } from '../utils/cn'

const statusConfig = {
  pending: { icon: Clock, color: 'bg-yellow-100 text-yellow-700', key: 'rental.status.pending' },
  accepted: { icon: CheckCircle, color: 'bg-green-100 text-green-700', key: 'rental.status.accepted' },
  rejected: { icon: XCircle, color: 'bg-red-100 text-red-700', key: 'rental.status.rejected' },
  cancelled: { icon: Ban, color: 'bg-gray-100 text-gray-700', key: 'rental.status.cancelled' },
}

export default function TenantDashboard() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language === 'en' ? 'en' : 'fr'
  const { tenantRequests, loading, fetchTenantRequests, cancelRequest } = useRentalStore()
  const [cancelId, setCancelId] = useState(null)

  useEffect(() => {
    fetchTenantRequests()
  }, [fetchTenantRequests])

  const handleCancel = async () => {
    try {
      await cancelRequest(cancelId)
      toast.success(t('rental.status.cancelled'))
    } catch {
      toast.error('Error')
    } finally {
      setCancelId(null)
    }
  }

  const pendingCount = tenantRequests.filter((r) => r.status === 'pending').length

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
      </div>
    )
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-primary-100 text-primary-600">
            <ClipboardList className="h-6 w-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-gray-900">{tenantRequests.length}</div>
            <div className="text-sm text-gray-500">{t('rental.myRequests')}</div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-yellow-100 text-yellow-600">
            <Clock className="h-6 w-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-gray-900">{pendingCount}</div>
            <div className="text-sm text-gray-500">{t('tenant.stats.pendingRequests')}</div>
          </div>
        </div>
      </div>

      <h2 className="text-xl font-bold text-gray-900 mb-4">{t('rental.myRequests')}</h2>

      {tenantRequests.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 text-center text-gray-500">
          {t('rental.noRequests')}
        </div>
      ) : (
        <div className="space-y-4">
          {tenantRequests.map((req) => {
            const cfg = statusConfig[req.status]
            const StatusIcon = cfg.icon
            const titleKey = lang === 'en' ? 'titleEn' : 'titleFr'
            return (
              <div
                key={req.id}
                className="bg-white rounded-xl shadow-sm border border-gray-100 p-5"
              >
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 truncate">
                      {req.property[titleKey]}
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">
                      {req.property.city} &bull; {req.property.neighborhood}
                    </p>
                    {(req.occupants || req.profession || req.hasPets || req.moveReason) && (
                      <div className="mt-2 bg-gray-50 rounded-lg p-3 grid grid-cols-2 gap-2 text-sm text-gray-600">
                        {req.occupants && (
                          <div className="flex items-center gap-1.5">
                            <Users className="h-3.5 w-3.5 text-gray-400" />
                            <span className="text-gray-500">{t('rental.questions.occupants')}:</span> {req.occupants}
                          </div>
                        )}
                        {req.profession && (
                          <div className="flex items-center gap-1.5">
                            <Briefcase className="h-3.5 w-3.5 text-gray-400" />
                            <span className="text-gray-500">{t('rental.questions.profession')}:</span> {req.profession}
                          </div>
                        )}
                        {req.hasPets && (
                          <div className="flex items-center gap-1.5">
                            <PawPrint className="h-3.5 w-3.5 text-gray-400" />
                            <span className="text-gray-500">{t('rental.questions.pets')}:</span>{' '}
                            {req.hasPets === 'yes' ? t('rental.questions.petsYes') : t('rental.questions.petsNo')}
                          </div>
                        )}
                        {req.moveReason && (
                          <div className="flex items-center gap-1.5">
                            <HelpCircle className="h-3.5 w-3.5 text-gray-400" />
                            <span className="text-gray-500">{t('rental.questions.moveReason')}:</span> {req.moveReason}
                          </div>
                        )}
                      </div>
                    )}
                    {req.message && (
                      <div className="text-sm text-gray-600 mt-2 whitespace-pre-line line-clamp-4">
                        <span className="text-gray-500">{t('rental.questions.additional')}:</span> {req.message}
                      </div>
                    )}
                    {req.desiredMoveInDate && (
                      <p className="text-xs text-gray-400 mt-1">
                        {t('rental.moveInDate')}: {req.desiredMoveInDate}
                      </p>
                    )}
                    {req.rejectionReason && (
                      <p className="text-sm text-red-600 mt-2">
                        {t('rental.rejectReason')}: {req.rejectionReason}
                      </p>
                    )}
                    <p className="text-xs text-gray-400 mt-2">
                      {new Date(req.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <span className={cn('inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium', cfg.color)}>
                      <StatusIcon className="h-3.5 w-3.5" />
                      {t(cfg.key)}
                    </span>
                    {req.status === 'pending' && (
                      <button
                        onClick={() => setCancelId(req.id)}
                        className="text-xs text-red-600 hover:text-red-700 hover:underline"
                      >
                        {t('rental.cancel')}
                      </button>
                    )}
                    {req.contractId && (
                      <span className="text-xs text-primary-600">
                        {t('rental.myContracts')} #{req.contractId}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Cancel confirm dialog */}
      <ConfirmDialog
        isOpen={!!cancelId}
        onClose={() => setCancelId(null)}
        onConfirm={handleCancel}
        title={t('rental.cancel')}
        message={t('rental.cancelWarning')}
        variant="warning"
        confirmLabel={t('rental.cancel')}
      />
    </motion.div>
  )
}
