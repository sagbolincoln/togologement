import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { motion } from 'motion/react'
import { FileText, Download, Wallet, CheckCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import { useRentalStore } from '../store/useRentalStore'
import { downloadContractPdf } from '../services/api'
import { formatPrice } from '../utils/formatPrice'
import { cn } from '../utils/cn'
import PaymentModal from '../components/rental/PaymentModal'

const contractStatusConfig = {
  draft: { color: 'bg-gray-100 text-gray-700', key: 'contract.status.draft' },
  pending_signature: { color: 'bg-yellow-100 text-yellow-700', key: 'contract.status.pending_signature' },
  signed: { color: 'bg-blue-100 text-blue-700', key: 'contract.status.signed' },
  active: { color: 'bg-green-100 text-green-700', key: 'contract.status.active' },
  terminated: { color: 'bg-red-100 text-red-700', key: 'contract.status.terminated' },
}

export default function TenantContracts() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language === 'en' ? 'en' : 'fr'
  const { tenantContracts, loading, fetchTenantContracts } = useRentalStore()
  const [payingContract, setPayingContract] = useState(null)

  useEffect(() => {
    fetchTenantContracts()
  }, [fetchTenantContracts])

  const handleDownload = async (id) => {
    try {
      await downloadContractPdf(id)
    } catch {
      toast.error('Error downloading PDF')
    }
  }

  const activeCount = tenantContracts.filter(
    (c) => c.status === 'active' || c.status === 'signed'
  ).length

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
            <FileText className="h-6 w-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-gray-900">{tenantContracts.length}</div>
            <div className="text-sm text-gray-500">{t('rental.myContracts')}</div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-green-100 text-green-600">
            <CheckCircle className="h-6 w-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-gray-900">{activeCount}</div>
            <div className="text-sm text-gray-500">{t('tenant.stats.activeContracts')}</div>
          </div>
        </div>
      </div>

      <h2 className="text-xl font-bold text-gray-900 mb-4">{t('rental.myContracts')}</h2>

      {tenantContracts.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 text-center text-gray-500">
          {t('rental.noContracts')}
        </div>
      ) : (
        <div className="space-y-4">
          {tenantContracts.map((contract) => {
            const cfg = contractStatusConfig[contract.status]
            const titleKey = lang === 'en' ? 'titleEn' : 'titleFr'
            return (
              <div
                key={contract.id}
                className="bg-white rounded-xl shadow-sm border border-gray-100 p-5"
              >
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 truncate">
                      {contract.property[titleKey]}
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">
                      {contract.property.city} &bull; {contract.owner.name}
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
                      <span className="font-medium">
                        {contract.paymentMethod
                          ? t(`contract.paymentMethod.${contract.paymentMethod}`)
                          : '-'}{' '}
                        ({t(`contract.paymentStatus.${contract.paymentStatus}`)})
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <span className={cn('px-3 py-1 rounded-full text-xs font-medium', cfg.color)}>
                      {t(cfg.key)}
                    </span>

                    {contract.status === 'pending_signature' && (
                      <button
                        onClick={() => setPayingContract(contract)}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-primary-600 hover:bg-primary-700 text-white text-xs rounded-lg font-medium transition-colors"
                      >
                        <Wallet className="h-3.5 w-3.5" />
                        {t('payment.pay')}
                      </button>
                    )}

                    {contract.pdfFilename && (
                      <button
                        onClick={() => handleDownload(contract.id)}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-primary-600 hover:bg-primary-50 text-xs rounded-lg font-medium transition-colors"
                      >
                        <Download className="h-3.5 w-3.5" />
                        {t('contract.download')}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
      <PaymentModal
        contract={payingContract}
        isOpen={!!payingContract}
        onClose={() => setPayingContract(null)}
      />
    </motion.div>
  )
}
