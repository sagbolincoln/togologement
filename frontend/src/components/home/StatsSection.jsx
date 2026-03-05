import { useTranslation } from 'react-i18next'
import { motion } from 'motion/react'
import { Building2, MapPin, Users, ThumbsUp } from 'lucide-react'

const stats = [
  { icon: Building2, value: '150+', labelKey: 'home.statsProperties' },
  { icon: MapPin, value: '6', labelKey: 'home.statsCities' },
  { icon: Users, value: '2,000+', labelKey: 'home.statsUsers' },
  { icon: ThumbsUp, value: '98%', labelKey: 'home.statsSatisfaction' },
]

export default function StatsSection() {
  const { t } = useTranslation()

  return (
    <section className="py-16 bg-primary-600">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-3xl font-bold text-white text-center mb-12"
        >
          {t('home.stats')}
        </motion.h2>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="text-center"
            >
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-white/10 mb-4">
                <stat.icon className="h-7 w-7 text-white" />
              </div>
              <div className="text-3xl sm:text-4xl font-extrabold text-white mb-2">
                {stat.value}
              </div>
              <div className="text-primary-200 font-medium">
                {t(stat.labelKey)}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
