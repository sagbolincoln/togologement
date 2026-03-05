import { useState } from 'react'
import { Search } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '../../utils/cn'

export default function SearchBar({ onSearch, className }) {
  const { t } = useTranslation()
  const [query, setQuery] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    onSearch?.(query)
  }

  const handleChange = (e) => {
    const value = e.target.value
    setQuery(value)
    onSearch?.(value)
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        'relative w-full max-w-xl',
        className
      )}
    >
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
        <input
          type="text"
          value={query}
          onChange={handleChange}
          placeholder={t('hero.search')}
          className={cn(
            'w-full rounded-full py-3 pl-12 pr-5',
            'bg-white shadow-lg shadow-gray-200/50',
            'border border-gray-200 text-gray-900 placeholder:text-gray-400',
            'focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent',
            'transition-shadow duration-200'
          )}
        />
      </div>
    </form>
  )
}
