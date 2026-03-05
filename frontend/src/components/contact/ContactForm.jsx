import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import toast from 'react-hot-toast'
import { Send, Phone, MessageCircle } from 'lucide-react'
import Button from '../common/Button'
import { cn } from '../../utils/cn'
import { sendContact } from '../../services/api'

const inputBase = [
  'block w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5',
  'text-sm text-gray-900 placeholder:text-gray-400',
  'transition-colors duration-200',
  'focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20',
  'disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-500',
].join(' ')

export default function ContactForm({ contact, className, propertyId }) {
  const { t } = useTranslation()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      message: '',
    },
  })

  const onSubmit = async (data) => {
    try {
      const payload = propertyId ? { ...data, propertyId } : data
      await sendContact(payload)
      toast.success(t('contact.success'))
      reset()
    } catch (err) {
      const message = err?.message || t('contact.error', 'Erreur lors de l envoi du message')
      toast.error(message)
    }
  }

  return (
    <div className={cn('space-y-6', className)}>
      {/* ---- Contact form ---- */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900">
          {t('contact.title')}
        </h3>

        {/* Name */}
        <div>
          <label
            htmlFor="contact-name"
            className="mb-1.5 block text-sm font-medium text-gray-700"
          >
            {t('contact.name')} <span className="text-red-500">*</span>
          </label>
          <input
            id="contact-name"
            type="text"
            placeholder={t('contact.name')}
            className={cn(inputBase, errors.name && 'border-red-400 focus:border-red-500 focus:ring-red-500/20')}
            {...register('name', { required: true })}
          />
          {errors.name && (
            <p className="mt-1 text-xs text-red-500">
              {t('contact.name')} is required
            </p>
          )}
        </div>

        {/* Email */}
        <div>
          <label
            htmlFor="contact-email"
            className="mb-1.5 block text-sm font-medium text-gray-700"
          >
            {t('contact.email')} <span className="text-red-500">*</span>
          </label>
          <input
            id="contact-email"
            type="email"
            placeholder={t('contact.email')}
            className={cn(inputBase, errors.email && 'border-red-400 focus:border-red-500 focus:ring-red-500/20')}
            {...register('email', {
              required: true,
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: 'Invalid email address',
              },
            })}
          />
          {errors.email && (
            <p className="mt-1 text-xs text-red-500">
              {errors.email.type === 'pattern'
                ? errors.email.message
                : `${t('contact.email')} is required`}
            </p>
          )}
        </div>

        {/* Phone (optional) */}
        <div>
          <label
            htmlFor="contact-phone"
            className="mb-1.5 block text-sm font-medium text-gray-700"
          >
            {t('contact.phone')}
          </label>
          <input
            id="contact-phone"
            type="tel"
            placeholder={t('contact.phone')}
            className={inputBase}
            {...register('phone')}
          />
        </div>

        {/* Message */}
        <div>
          <label
            htmlFor="contact-message"
            className="mb-1.5 block text-sm font-medium text-gray-700"
          >
            {t('contact.message')} <span className="text-red-500">*</span>
          </label>
          <textarea
            id="contact-message"
            rows={4}
            placeholder={t('contact.messagePlaceholder')}
            className={cn(inputBase, 'resize-none', errors.message && 'border-red-400 focus:border-red-500 focus:ring-red-500/20')}
            {...register('message', { required: true })}
          />
          {errors.message && (
            <p className="mt-1 text-xs text-red-500">
              {t('contact.message')} is required
            </p>
          )}
        </div>

        {/* Submit */}
        <Button
          type="submit"
          icon={Send}
          loading={isSubmitting}
          className="w-full"
        >
          {t('contact.send')}
        </Button>
      </form>

      {/* ---- Quick contact buttons ---- */}
      {contact && (contact.whatsapp || contact.phone) && (
        <div className="space-y-3 border-t border-gray-200 pt-5">
          {contact.whatsapp && (
            <a
              href={`https://wa.me/${contact.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                'inline-flex w-full items-center justify-center gap-2 rounded-lg px-5 py-2.5',
                'text-sm font-medium text-white shadow-sm transition-colors duration-200',
                'bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500/40 focus:ring-offset-2'
              )}
            >
              <MessageCircle className="h-4 w-4" />
              {t('contact.whatsapp')}
            </a>
          )}

          {contact.phone && (
            <a
              href={`tel:${contact.phone}`}
              className={cn(
                'inline-flex w-full items-center justify-center gap-2 rounded-lg px-5 py-2.5',
                'text-sm font-medium shadow-sm transition-colors duration-200',
                'border-2 border-primary-600 text-primary-600 hover:bg-primary-50',
                'focus:outline-none focus:ring-2 focus:ring-primary-500/40 focus:ring-offset-2'
              )}
            >
              <Phone className="h-4 w-4" />
              {t('contact.call')}
            </a>
          )}
        </div>
      )}
    </div>
  )
}
