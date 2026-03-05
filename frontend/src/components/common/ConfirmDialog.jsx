import { useTranslation } from 'react-i18next'
import { AlertTriangle, Trash2, CheckCircle, Info } from 'lucide-react'
import Modal from './Modal'
import Button from './Button'

const variantConfig = {
  danger: {
    icon: Trash2,
    iconBg: 'bg-red-100',
    iconColor: 'text-red-600',
    confirmVariant: 'primary',
    confirmClass: 'bg-red-600 hover:bg-red-700 focus:ring-red-500',
  },
  warning: {
    icon: AlertTriangle,
    iconBg: 'bg-amber-100',
    iconColor: 'text-amber-600',
    confirmVariant: 'primary',
    confirmClass: 'bg-amber-600 hover:bg-amber-700 focus:ring-amber-500',
  },
  success: {
    icon: CheckCircle,
    iconBg: 'bg-green-100',
    iconColor: 'text-green-600',
    confirmVariant: 'primary',
    confirmClass: 'bg-green-600 hover:bg-green-700 focus:ring-green-500',
  },
  info: {
    icon: Info,
    iconBg: 'bg-blue-100',
    iconColor: 'text-blue-600',
    confirmVariant: 'primary',
    confirmClass: 'bg-blue-600 hover:bg-blue-700 focus:ring-blue-500',
  },
}

export default function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  variant = 'danger',
  confirmLabel,
  loading = false,
  children,
}) {
  const { t } = useTranslation()
  const cfg = variantConfig[variant]
  const Icon = cfg.icon

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="sm">
      <div className="text-center">
        <div className={`mx-auto w-12 h-12 rounded-full ${cfg.iconBg} flex items-center justify-center mb-4`}>
          <Icon className={`h-6 w-6 ${cfg.iconColor}`} />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
        {message && <p className="text-sm text-gray-600 mb-4">{message}</p>}
      </div>

      {children && <div className="mb-4">{children}</div>}

      <div className="flex gap-3 justify-end">
        <Button variant="ghost" onClick={onClose} disabled={loading}>
          {t('admin.form.cancel')}
        </Button>
        <Button
          className={cfg.confirmClass}
          onClick={onConfirm}
          loading={loading}
        >
          {confirmLabel || title}
        </Button>
      </div>
    </Modal>
  )
}
