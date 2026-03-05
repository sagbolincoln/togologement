import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Building2, Globe, Smartphone, CreditCard, Calendar, Clock, MapPin, ChevronLeft, Check } from 'lucide-react'
import toast from 'react-hot-toast'
import { useRentalStore } from '../../store/useRentalStore'
import { formatPrice } from '../../utils/formatPrice'
import Modal from '../common/Modal'
import Button from '../common/Button'
import { inputCls } from '../../utils/cn'

export default function PaymentModal({ contract, isOpen, onClose }) {
  const { t } = useTranslation()
  const { signContract, updatePayment } = useRentalStore()
  const [step, setStep] = useState('choose')
  const [submitting, setSubmitting] = useState(false)

  const [appointmentDate, setAppointmentDate] = useState('')
  const [appointmentTime, setAppointmentTime] = useState('')

  const [selectedMethod, setSelectedMethod] = useState(null)
  const [phoneNumber, setPhoneNumber] = useState('')

  const handleAgencySubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await signContract(contract.id)
      await updatePayment(contract.id, { paymentMethod: 'agency', paymentStatus: 'unpaid' })
      toast.success(t('payment.agencySuccess'))
      onClose()
    } catch {
      toast.error(t('payment.error'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleOnlineSubmit = async (e) => {
    e.preventDefault()
    if (!selectedMethod) return
    setSubmitting(true)
    try {
      await signContract(contract.id)
      await updatePayment(contract.id, { paymentMethod: 'online', paymentStatus: 'unpaid' })
      toast.success(t('payment.onlineSuccess'))
      onClose()
    } catch {
      toast.error(t('payment.error'))
    } finally {
      setSubmitting(false)
    }
  }

  const paymentMethods = [
    { id: 'tmoney', name: 'TMoney', icon: Smartphone, color: 'bg-blue-50 border-blue-200 hover:bg-blue-100', activeColor: 'bg-blue-100 border-blue-500 ring-2 ring-blue-500', textColor: 'text-blue-700' },
    { id: 'flooz', name: 'Flooz', icon: Smartphone, color: 'bg-orange-50 border-orange-200 hover:bg-orange-100', activeColor: 'bg-orange-100 border-orange-500 ring-2 ring-orange-500', textColor: 'text-orange-700' },
    { id: 'card', name: t('payment.card'), icon: CreditCard, color: 'bg-purple-50 border-purple-200 hover:bg-purple-100', activeColor: 'bg-purple-100 border-purple-500 ring-2 ring-purple-500', textColor: 'text-purple-700' },
  ]

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      {/* Custom header with back button */}
      <div className="flex items-center gap-2 mb-4">
        {step !== 'choose' && (
          <button
            onClick={() => setStep('choose')}
            className="p-1 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        )}
        <h2 className="text-lg font-bold text-gray-900">{t('payment.title')}</h2>
      </div>

      {/* Amount summary */}
      <div className="p-4 bg-gray-50 rounded-xl mb-4">
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-600">{t('payment.amountDue')}</span>
          <span className="text-lg font-bold text-gray-900">{formatPrice(contract.deposit + contract.monthlyRent)}</span>
        </div>
        <div className="flex justify-between items-center mt-1 text-xs text-gray-500">
          <span>{t('contract.deposit')}: {formatPrice(contract.deposit)}</span>
          <span>{t('contract.monthlyRent')}: {formatPrice(contract.monthlyRent)}</span>
        </div>
      </div>

      {/* Step: Choose payment type */}
      {step === 'choose' && (
        <div className="space-y-3">
          <p className="text-sm text-gray-600 mb-4">{t('payment.chooseMethod')}</p>

          <button
            onClick={() => setStep('online')}
            className="w-full flex items-center gap-4 p-4 border-2 border-gray-200 rounded-xl hover:border-primary-400 hover:bg-primary-50 transition-all text-left group"
          >
            <div className="p-3 rounded-xl bg-primary-100 text-primary-600 group-hover:bg-primary-200 transition-colors">
              <Globe className="h-6 w-6" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900">{t('payment.online')}</h3>
              <p className="text-sm text-gray-500">{t('payment.onlineDesc')}</p>
            </div>
          </button>

          <button
            onClick={() => setStep('agency')}
            className="w-full flex items-center gap-4 p-4 border-2 border-gray-200 rounded-xl hover:border-amber-400 hover:bg-amber-50 transition-all text-left group"
          >
            <div className="p-3 rounded-xl bg-amber-100 text-amber-600 group-hover:bg-amber-200 transition-colors">
              <Building2 className="h-6 w-6" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900">{t('payment.agency')}</h3>
              <p className="text-sm text-gray-500">{t('payment.agencyDesc')}</p>
            </div>
          </button>
        </div>
      )}

      {/* Step: Pay at agency */}
      {step === 'agency' && (
        <form onSubmit={handleAgencySubmit} className="space-y-4">
          <p className="text-sm text-gray-600">{t('payment.agencyInfo')}</p>

          <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl">
            <div className="flex items-center gap-2 text-amber-800">
              <MapPin className="h-4 w-4" />
              <span className="text-sm font-medium">{t('payment.agencyAddress')}</span>
            </div>
            <p className="text-sm text-amber-700 mt-1">Bd du 13 Janvier, Lomé, Togo</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              <Calendar className="inline h-4 w-4 mr-1" />
              {t('payment.appointmentDate')} *
            </label>
            <input
              type="date"
              value={appointmentDate}
              onChange={(e) => setAppointmentDate(e.target.value)}
              min={new Date().toISOString().split('T')[0]}
              className={inputCls}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              <Clock className="inline h-4 w-4 mr-1" />
              {t('payment.appointmentTime')} *
            </label>
            <select
              value={appointmentTime}
              onChange={(e) => setAppointmentTime(e.target.value)}
              className={inputCls}
              required
            >
              <option value="">{t('payment.selectTime')}</option>
              <option value="08:00">08:00 - 09:00</option>
              <option value="09:00">09:00 - 10:00</option>
              <option value="10:00">10:00 - 11:00</option>
              <option value="11:00">11:00 - 12:00</option>
              <option value="14:00">14:00 - 15:00</option>
              <option value="15:00">15:00 - 16:00</option>
              <option value="16:00">16:00 - 17:00</option>
            </select>
          </div>

          <Button
            type="submit"
            loading={submitting}
            icon={Calendar}
            className="w-full bg-amber-600 hover:bg-amber-700 focus:ring-amber-500"
          >
            {t('payment.bookAppointment')}
          </Button>
        </form>
      )}

      {/* Step: Pay online */}
      {step === 'online' && (
        <form onSubmit={handleOnlineSubmit} className="space-y-4">
          <p className="text-sm text-gray-600">{t('payment.selectOnlineMethod')}</p>

          <div className="space-y-2">
            {paymentMethods.map((method) => {
              const Icon = method.icon
              const isActive = selectedMethod === method.id
              return (
                <button
                  type="button"
                  key={method.id}
                  onClick={() => setSelectedMethod(method.id)}
                  className={`w-full flex items-center gap-3 p-4 border-2 rounded-xl transition-all text-left ${isActive ? method.activeColor : method.color}`}
                >
                  <Icon className={`h-5 w-5 ${method.textColor}`} />
                  <span className={`font-medium flex-1 ${method.textColor}`}>{method.name}</span>
                  {isActive && <Check className={`h-5 w-5 ${method.textColor}`} />}
                </button>
              )
            })}
          </div>

          {selectedMethod && selectedMethod !== 'card' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <Smartphone className="inline h-4 w-4 mr-1" />
                {t('payment.phoneNumber')} *
              </label>
              <input
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className={inputCls}
                placeholder="Ex: 90 XX XX XX"
                required
              />
            </div>
          )}

          <Button
            type="submit"
            loading={submitting}
            disabled={!selectedMethod || (selectedMethod !== 'card' && !phoneNumber.trim())}
            icon={CreditCard}
            className="w-full"
          >
            {t('payment.pay')}
          </Button>
        </form>
      )}
    </Modal>
  )
}
