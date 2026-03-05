import { useTranslation } from 'react-i18next'
import { cn } from '../../utils/cn'

const languages = {
  fr: { label: 'FR', flag: '\u{1F1EB}\u{1F1F7}' },
  en: { label: 'EN', flag: '\u{1F1EC}\u{1F1E7}' },
}

export default function LanguageSwitcher({ className }) {
  const { i18n } = useTranslation()
  const currentLang = i18n.language?.startsWith('fr') ? 'fr' : 'en'
  const nextLang = currentLang === 'fr' ? 'en' : 'fr'

  const handleToggle = () => {
    i18n.changeLanguage(nextLang)
  }

  return (
    <button
      onClick={handleToggle}
      title={languages[nextLang].label}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5',
        'text-sm font-medium border border-gray-200 bg-white',
        'hover:bg-gray-50 transition-colors duration-200',
        'focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-1',
        className
      )}
    >
      <span className="text-base leading-none">{languages[currentLang].flag}</span>
      <span>{languages[currentLang].label}</span>
    </button>
  )
}
