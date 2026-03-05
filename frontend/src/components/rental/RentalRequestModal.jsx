import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Send, Calendar, Clock, Users, Briefcase, PawPrint, HelpCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import { useRentalStore } from '../../store/useRentalStore'
import Modal from '../common/Modal'
import Button from '../common/Button'
import { inputCls } from '../../utils/cn'

export default function RentalRequestModal({ property, isOpen, onClose }) {
  const { t } = useTranslation()
  const createRequest = useRentalStore((s) => s.createRequest)
  const [occupants, setOccupants] = useState(1)
  const [profession, setProfession] = useState('')
  const [hasPets, setHasPets] = useState('no')
  const [moveReason, setMoveReason] = useState('')
  const [additionalMessage, setAdditionalMessage] = useState('')
  const [desiredMoveInDate, setDesiredMoveInDate] = useState('')
  const [duration, setDuration] = useState(12)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!profession.trim() || !moveReason.trim()) {
      toast.error(t('rental.questions.required'))
      return
    }
    setSubmitting(true)
    try {
      await createRequest({
        propertyId: Number(property.id),
        occupants,
        profession,
        hasPets,
        moveReason,
        message: additionalMessage.trim() || null,
        desiredMoveInDate: desiredMoveInDate || null,
        duration: duration || null,
      })
      toast.success(t('rental.requestSent'))
      onClose()
    } catch (err) {
      const msg = err.data?.error || err.message
      toast.error(msg)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={t('rental.modalTitle')}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            <Users className="inline h-4 w-4 mr-1" />
            {t('rental.questions.occupants')} *
          </label>
          <input
            type="number"
            min={1}
            max={20}
            value={occupants}
            onChange={(e) => setOccupants(Number(e.target.value))}
            className={inputCls}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            <Briefcase className="inline h-4 w-4 mr-1" />
            {t('rental.questions.profession')} *
          </label>
          <input
            type="text"
            value={profession}
            onChange={(e) => setProfession(e.target.value)}
            className={inputCls}
            placeholder={t('rental.questions.professionPlaceholder')}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            <PawPrint className="inline h-4 w-4 mr-1" />
            {t('rental.questions.pets')}
          </label>
          <select
            value={hasPets}
            onChange={(e) => setHasPets(e.target.value)}
            className={inputCls}
          >
            <option value="no">{t('rental.questions.petsNo')}</option>
            <option value="yes">{t('rental.questions.petsYes')}</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            <HelpCircle className="inline h-4 w-4 mr-1" />
            {t('rental.questions.moveReason')} *
          </label>
          <select
            value={moveReason}
            onChange={(e) => setMoveReason(e.target.value)}
            className={inputCls}
            required
          >
            <option value="">{t('rental.questions.moveReasonPlaceholder')}</option>
            <option value={t('rental.questions.reasons.work')}>{t('rental.questions.reasons.work')}</option>
            <option value={t('rental.questions.reasons.study')}>{t('rental.questions.reasons.study')}</option>
            <option value={t('rental.questions.reasons.family')}>{t('rental.questions.reasons.family')}</option>
            <option value={t('rental.questions.reasons.bigger')}>{t('rental.questions.reasons.bigger')}</option>
            <option value={t('rental.questions.reasons.cheaper')}>{t('rental.questions.reasons.cheaper')}</option>
            <option value={t('rental.questions.reasons.other')}>{t('rental.questions.reasons.other')}</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            <Calendar className="inline h-4 w-4 mr-1" />
            {t('rental.moveInDate')}
          </label>
          <input
            type="date"
            value={desiredMoveInDate}
            onChange={(e) => setDesiredMoveInDate(e.target.value)}
            min={new Date().toISOString().split('T')[0]}
            className={inputCls}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            <Clock className="inline h-4 w-4 mr-1" />
            {t('rental.duration')}
          </label>
          <select
            value={duration}
            onChange={(e) => setDuration(Number(e.target.value))}
            className={inputCls}
          >
            {[3, 6, 9, 12, 18, 24, 36].map((m) => (
              <option key={m} value={m}>
                {m} {t('rental.months')}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {t('rental.questions.additional')}
          </label>
          <textarea
            value={additionalMessage}
            onChange={(e) => setAdditionalMessage(e.target.value)}
            rows={2}
            className={`${inputCls} resize-none`}
            placeholder={t('rental.questions.additionalPlaceholder')}
          />
        </div>

        <Button
          type="submit"
          loading={submitting}
          icon={Send}
          className="w-full"
        >
          {t('rental.submit')}
        </Button>
      </form>
    </Modal>
  )
}
