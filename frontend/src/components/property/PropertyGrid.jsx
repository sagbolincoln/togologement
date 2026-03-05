import { useTranslation } from 'react-i18next'
import { motion } from 'motion/react'
import { SearchX } from 'lucide-react'
import PropertyCard from './PropertyCard'
import { cn } from '../../utils/cn'

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: 'easeOut',
    },
  },
}

export default function PropertyGrid({ properties = [], className }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language === 'en' ? 'en' : 'fr'

  if (!properties || properties.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="rounded-full bg-gray-100 p-5 mb-5">
          <SearchX className="h-10 w-10 text-gray-400" />
        </div>
        <h3 className="text-lg font-semibold text-gray-800 mb-2">
          {lang === 'fr'
            ? 'Aucun bien trouv\u00e9'
            : 'No properties found'}
        </h3>
        <p className="text-sm text-gray-500 max-w-sm">
          {lang === 'fr'
            ? 'Essayez de modifier vos filtres ou d\u2019\u00e9largir votre recherche pour voir plus de r\u00e9sultats.'
            : 'Try adjusting your filters or broadening your search to see more results.'}
        </p>
      </div>
    )
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className={cn(
        'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6',
        className
      )}
    >
      {properties.map((property) => (
        <motion.div key={property.id} variants={itemVariants}>
          <PropertyCard property={property} />
        </motion.div>
      ))}
    </motion.div>
  )
}
