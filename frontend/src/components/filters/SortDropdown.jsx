import { useTranslation } from 'react-i18next'
import { ArrowUpDown } from 'lucide-react'
import { usePropertyStore } from '../../store/usePropertyStore'
import { SORT_OPTIONS } from '../../utils/constants'
import { cn } from '../../utils/cn'

export default function SortDropdown({ className }) {
  const { t } = useTranslation()
  const { sortBy, setSortBy } = usePropertyStore()

  return (
    <div className={cn('inline-flex items-center gap-2', className)}>
      <ArrowUpDown className="h-4 w-4 text-gray-500 shrink-0" />
      <select
        value={sortBy}
        onChange={(e) => setSortBy(e.target.value)}
        className={cn(
          'rounded-lg border border-gray-300 bg-white px-3 py-2 pr-8 text-sm text-gray-700',
          'focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent',
          'transition-colors duration-150 cursor-pointer'
        )}
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {t(option.labelKey)}
          </option>
        ))}
      </select>
    </div>
  )
}
