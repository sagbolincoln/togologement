import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { Search, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { usePropertyStore } from '../../store/usePropertyStore'

export default function HeroSection() {
  const { t } = useTranslation()
  const [query, setQuery] = useState('')
  const setSearchQuery = usePropertyStore((s) => s.setSearchQuery)

  const handleSearch = (e) => {
    e.preventDefault()
    setSearchQuery(query)
    window.location.href = '/listings'
  }

  return (
    <section className="relative min-h-[600px] flex items-center overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0">
        <img
          src="/images/properties/hotel-lomé-la-palmeraie.jpg"
          alt="Hero background"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-primary-900/80 to-primary-800/60" />
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-2xl"
        >
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-tight mb-6">
            {t('hero.title')}
          </h1>
          <p className="text-lg sm:text-xl text-primary-100 mb-8">
            {t('hero.subtitle')}
          </p>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 mb-8">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('hero.search')}
                className="w-full pl-12 pr-4 py-4 rounded-xl text-gray-800 bg-white shadow-lg focus:outline-none focus:ring-2 focus:ring-accent-500 text-lg"
              />
            </div>
            <button
              type="submit"
              className="px-8 py-4 bg-accent-500 hover:bg-accent-600 text-white font-semibold rounded-xl shadow-lg transition-colors flex items-center justify-center gap-2"
            >
              {t('hero.cta')}
              <ChevronRight className="h-5 w-5" />
            </button>
          </form>

          {/* Quick stats */}
          <div className="flex gap-8 text-white/90">
            <div>
              <div className="text-2xl font-bold">150+</div>
              <div className="text-sm text-primary-200">{t('home.statsProperties')}</div>
            </div>
            <div>
              <div className="text-2xl font-bold">6</div>
              <div className="text-sm text-primary-200">{t('home.statsCities')}</div>
            </div>
            <div>
              <div className="text-2xl font-bold">98%</div>
              <div className="text-sm text-primary-200">{t('home.statsSatisfaction')}</div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
