import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import {
  Plus, Building2, CheckCircle, XCircle, Eye, MessageSquare,
  ClipboardList, FileText, Clock, Download, CreditCard,
  Users, Briefcase, PawPrint, HelpCircle
} from 'lucide-react'
import toast from 'react-hot-toast'
import { useOwnerStore } from '../store/useOwnerStore'
import { useRentalStore } from '../store/useRentalStore'
import { downloadContractPdf } from '../services/api'
import PropertyTable from '../components/admin/PropertyTable'
import ConfirmDialog from '../components/common/ConfirmDialog'
import { formatPrice } from '../utils/formatPrice'
import { cn, inputCls } from '../utils/cn'

const statusConfig = {
  pending: { color: 'bg-yellow-100 text-yellow-700', key: 'rental.status.pending' },
  accepted: { color: 'bg-green-100 text-green-700', key: 'rental.status.accepted' },
  rejected: { color: 'bg-red-100 text-red-700', key: 'rental.status.rejected' },
  cancelled: { color: 'bg-gray-100 text-gray-700', key: 'rental.status.cancelled' },
}

const contractStatusConfig = {
  draft: { color: 'bg-gray-100 text-gray-700', key: 'contract.status.draft' },
  pending_signature: { color: 'bg-yellow-100 text-yellow-700', key: 'contract.status.pending_signature' },
  signed: { color: 'bg-blue-100 text-blue-700', key: 'contract.status.signed' },
  active: { color: 'bg-green-100 text-green-700', key: 'contract.status.active' },
  terminated: { color: 'bg-red-100 text-red-700', key: 'contract.status.terminated' },
}

export default function OwnerDashboard() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language === 'en' ? 'en' : 'fr'
  const { properties, loading, fetchProperties, deleteProperty } = useOwnerStore()
  const {
    ownerRequests, ownerContracts, fetchOwnerRequests, fetchOwnerContracts,
    acceptRequest, rejectRequest, updatePayment,
  } = useRentalStore()

  const [activeTab, setActiveTab] = useState('properties')
  const [deleteId, setDeleteId] = useState(null)
  const [acceptId, setAcceptId] = useState(null)
  const [rejectId, setRejectId] = useState(null)
  const [rejectReason, setRejectReason] = useState('')

  useEffect(() => {
    fetchProperties()
    fetchOwnerRequests()
    fetchOwnerContracts()
  }, [fetchProperties, fetchOwnerRequests, fetchOwnerContracts])

  const available = properties.filter((p) => p.status === 'available').length
  const rented = properties.filter((p) => p.status === 'rented').length
  const totalViews = properties.reduce((sum, p) => sum + (p.viewCount || 0), 0)
  const pendingRequests = ownerRequests.filter((r) => r.status === 'pending').length

  const handleDelete = async () => {
    try {
      await deleteProperty(deleteId)
      toast.success(t('admin.deleteSuccess'))
    } catch {
      toast.error('Erreur lors de la suppression')
    } finally {
      setDeleteId(null)
    }
  }

  const handleAccept = async () => {
    try {
      await acceptRequest(acceptId)
      toast.success(t('rental.status.accepted'))
    } catch (err) {
      toast.error(err.data?.error || 'Error')
    } finally {
      setAcceptId(null)
    }
  }

  const handleReject = async () => {
    if (!rejectId) return
    try {
      await rejectRequest(rejectId, rejectReason)
      toast.success(t('rental.status.rejected'))
    } catch {
      toast.error('Error')
    } finally {
      setRejectId(null)
      setRejectReason('')
    }
  }

  const handleMarkPaid = async (id) => {
    try {
      await updatePayment(id, { paymentMethod: 'agency', paymentStatus: 'paid' })
      toast.success(t('contract.paymentStatus.paid'))
      fetchProperties()
    } catch {
      toast.error('Error')
    }
  }

  const handleDownload = async (id) => {
    try {
      await downloadContractPdf(id)
    } catch {
      toast.error('Error downloading PDF')
    }
  }

  const stats = [
    { label: t('admin.properties'), value: properties.length, icon: Building2, color: 'bg-primary-100 text-primary-600' },
    { label: t('property.available'), value: available, icon: CheckCircle, color: 'bg-green-100 text-green-600' },
    { label: t('property.rented'), value: rented, icon: XCircle, color: 'bg-red-100 text-red-600' },
    { label: t('owner.totalViews'), value: totalViews, icon: Eye, color: 'bg-blue-100 text-blue-600' },
    { label: t('owner.pendingRequests'), value: pendingRequests, icon: Clock, color: 'bg-yellow-100 text-yellow-600' },
  ]

  const tabs = [
    { id: 'properties', label: t('owner.myProperties'), icon: Building2 },
    { id: 'requests', label: t('owner.requests'), icon: ClipboardList, badge: pendingRequests },
    { id: 'contracts', label: t('owner.contracts'), icon: FileText },
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
      </div>
    )
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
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

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-gray-200 pb-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-t-lg font-medium text-sm transition-colors',
              activeTab === tab.id
                ? 'bg-white text-primary-600 border border-gray-200 border-b-white -mb-[calc(0.5rem+1px)]'
                : 'text-gray-500 hover:text-gray-700'
            )}
          >
            <tab.icon className="h-4 w-4" />
            {tab.label}
            {tab.badge > 0 && (
              <span className="ml-1 px-1.5 py-0.5 bg-yellow-500 text-white text-xs rounded-full">
                {tab.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Properties tab */}
      {activeTab === 'properties' && (
        <>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">{t('owner.myProperties')}</h2>
            <Link
              to="/owner/new"
              className="flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium text-sm transition-colors"
            >
              <Plus className="h-4 w-4" />
              {t('owner.addProperty')}
            </Link>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <PropertyTable properties={properties} onDelete={(id) => setDeleteId(id)} basePath="/owner" />
          </div>
        </>
      )}

      {/* Requests tab */}
      {activeTab === 'requests' && (
        <>
          <h2 className="text-xl font-bold text-gray-900 mb-4">{t('owner.requests')}</h2>
          {ownerRequests.length === 0 ? (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 text-center text-gray-500">
              {t('rental.noRequests')}
            </div>
          ) : (
            <div className="space-y-4">
              {ownerRequests.map((req) => {
                const cfg = statusConfig[req.status]
                const titleKey = lang === 'en' ? 'titleEn' : 'titleFr'
                return (
                  <div key={req.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                    <div className="flex items-start justify-between gap-4 flex-wrap">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-gray-900 truncate">
                          {req.property[titleKey]}
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">
                          {t('rental.from')}: <span className="font-medium">{req.tenant.name}</span> ({req.tenant.email})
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
                          <div className="text-sm text-gray-600 mt-2 bg-gray-50 rounded-lg p-3 whitespace-pre-line">
                            <span className="text-gray-500">{t('rental.questions.additional')}:</span> {req.message}
                          </div>
                        )}
                        <div className="flex gap-4 mt-2 text-xs text-gray-400">
                          {req.desiredMoveInDate && (
                            <span>{t('rental.moveInDate')}: {req.desiredMoveInDate}</span>
                          )}
                          {req.duration && (
                            <span>{t('rental.duration')}: {req.duration} {t('rental.months')}</span>
                          )}
                        </div>
                        <p className="text-xs text-gray-400 mt-1">
                          {new Date(req.createdAt).toLocaleDateString()}
                        </p>
                      </div>

                      <div className="flex flex-col items-end gap-2">
                        <span className={cn('px-3 py-1 rounded-full text-xs font-medium', cfg.color)}>
                          {t(cfg.key)}
                        </span>
                        {req.status === 'pending' && (
                          <div className="flex gap-2">
                            <button
                              onClick={() => setAcceptId(req.id)}
                              className="flex items-center gap-1 px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white text-xs rounded-lg font-medium transition-colors"
                            >
                              <CheckCircle className="h-3.5 w-3.5" />
                              {t('rental.accept')}
                            </button>
                            <button
                              onClick={() => setRejectId(req.id)}
                              className="flex items-center gap-1 px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs rounded-lg font-medium transition-colors"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              {t('rental.reject')}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </>
      )}

      {/* Contracts tab */}
      {activeTab === 'contracts' && (
        <>
          <h2 className="text-xl font-bold text-gray-900 mb-4">{t('owner.contracts')}</h2>
          {ownerContracts.length === 0 ? (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 text-center text-gray-500">
              {t('rental.noContracts')}
            </div>
          ) : (
            <div className="space-y-4">
              {ownerContracts.map((contract) => {
                const cfg = contractStatusConfig[contract.status]
                const titleKey = lang === 'en' ? 'titleEn' : 'titleFr'
                return (
                  <div key={contract.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                    <div className="flex items-start justify-between gap-4 flex-wrap">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-gray-900 truncate">
                          {contract.property[titleKey]}
                        </h3>
                        <p className="text-sm text-gray-500 mt-1">
                          {t('rental.tenant')}: <span className="font-medium">{contract.tenant.name}</span>
                        </p>
                        <div className="grid grid-cols-2 gap-2 mt-3 text-sm">
                          <div>
                            <span className="text-gray-500">{t('contract.monthlyRent')}:</span>{' '}
                            <span className="font-medium">{formatPrice(contract.monthlyRent)}</span>
                          </div>
                          <div>
                            <span className="text-gray-500">{t('contract.deposit')}:</span>{' '}
                            <span className="font-medium">{formatPrice(contract.deposit)}</span>
                          </div>
                          <div>
                            <span className="text-gray-500">{t('contract.startDate')}:</span>{' '}
                            <span className="font-medium">{contract.startDate}</span>
                          </div>
                          <div>
                            <span className="text-gray-500">{t('contract.endDate')}:</span>{' '}
                            <span className="font-medium">{contract.endDate}</span>
                          </div>
                        </div>
                        <div className="mt-2 text-sm">
                          <span className="text-gray-500">{t('contract.payment')}:</span>{' '}
                          <span className={cn(
                            'font-medium',
                            contract.paymentStatus === 'paid' ? 'text-green-600' : 'text-yellow-600'
                          )}>
                            {t(`contract.paymentStatus.${contract.paymentStatus}`)}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-2">
                        <span className={cn('px-3 py-1 rounded-full text-xs font-medium', cfg.color)}>
                          {t(cfg.key)}
                        </span>

                        {contract.pdfFilename && (
                          <button
                            onClick={() => handleDownload(contract.id)}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-primary-600 hover:bg-primary-50 text-xs rounded-lg font-medium transition-colors"
                          >
                            <Download className="h-3.5 w-3.5" />
                            {t('contract.download')}
                          </button>
                        )}

                        {(contract.status === 'signed') && contract.paymentStatus !== 'paid' && (
                          <button
                            onClick={() => handleMarkPaid(contract.id)}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white text-xs rounded-lg font-medium transition-colors"
                          >
                            <CreditCard className="h-3.5 w-3.5" />
                            {t('contract.markPaid')}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </>
      )}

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

      {/* Accept confirm dialog */}
      <ConfirmDialog
        isOpen={!!acceptId}
        onClose={() => setAcceptId(null)}
        onConfirm={handleAccept}
        title={t('rental.accept')}
        message={t('rental.acceptConfirm')}
        variant="success"
        confirmLabel={t('rental.accept')}
      />

      {/* Reject confirm dialog with textarea */}
      <ConfirmDialog
        isOpen={!!rejectId}
        onClose={() => { setRejectId(null); setRejectReason('') }}
        onConfirm={handleReject}
        title={t('rental.reject')}
        variant="danger"
        confirmLabel={t('rental.reject')}
      >
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {t('rental.rejectReason')}
          </label>
          <textarea
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            rows={3}
            className={`${inputCls} resize-none`}
            placeholder={t('rental.rejectReasonPlaceholder')}
          />
        </div>
      </ConfirmDialog>
    </motion.div>
  )
}
