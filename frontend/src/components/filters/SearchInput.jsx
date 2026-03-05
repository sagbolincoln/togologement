import { useTranslation } from 'react-i18next'
import { Search, X } from 'lucide-react'
import { usePropertyStore } from '../../store/usePropertyStore'
import { cn } from '../../utils/cn'

export default function SearchInput({ className }) {
  const { t } = useTranslation()
  const { searchQuery, setSearchQuery } = usePropertyStore()

  return (
    <div className={cn('relative w-full', className)}>
      <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 pointer-events-none" />
      <input
        type="text"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        placeholder={t('hero.search')}
        className={cn(
          'w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-11 text-sm text-gray-900',
          'placeholder:text-gray-400',
          'focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent',
          'transition-colors duration-150',
          searchQuery ? 'pr-10' : 'pr-4'
        )}
      />
      {searchQuery && (
        <button
          onClick={() => setSearchQuery('')}
          className={cn(
            'absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1',
            'text-gray-400 hover:text-gray-600 hover:bg-gray-100',
            'transition-colors duration-150'
          )}
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  )
}
