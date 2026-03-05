import { useTranslation } from 'react-i18next'
import { motion } from 'motion/react'
import { Search, CalendarCheck, Home } from 'lucide-react'

const steps = [
  { icon: Search, titleKey: 'home.step1Title', descKey: 'home.step1Desc', color: 'bg-primary-100 text-primary-600' },
  { icon: CalendarCheck, titleKey: 'home.step2Title', descKey: 'home.step2Desc', color: 'bg-accent-100 text-accent-600' },
  { icon: Home, titleKey: 'home.step3Title', descKey: 'home.step3Desc', color: 'bg-green-100 text-green-600' },
]

export default function HowItWorks() {
  const { t } = useTranslation()

  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            {t('home.howItWorks')}
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            {t('home.howItWorksSub')}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((step, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.2 }}
              className="text-center p-8"
            >
              <div className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl ${step.color} mb-6`}>
                <step.icon className="h-8 w-8" />
              </div>
              <div className="text-sm font-semibold text-primary-600 mb-2">
                {String(index + 1).padStart(2, '0')}
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                {t(step.titleKey)}
              </h3>
              <p className="text-gray-600 leading-relaxed">
                {t(step.descKey)}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
