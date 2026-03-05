import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Home, MapPin, Phone, Mail, Send } from 'lucide-react'

export default function Footer() {
  const { t } = useTranslation()
  const [email, setEmail] = useState('')

  const handleSubscribe = (e) => {
    e.preventDefault()
    if (email.trim()) {
      setEmail('')
    }
  }

  return (
    <footer className="bg-gray-900 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Column 1 - Logo & About */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2 text-xl font-bold text-white">
              <Home className="h-6 w-6 text-primary-400" />
              <span>TogoLogement</span>
            </Link>
            <p className="text-sm text-gray-400 leading-relaxed">
              {t('footer.aboutText')}
            </p>
          </div>

          {/* Column 2 - Quick Links */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-300 mb-4">
              {t('footer.quickLinks')}
            </h3>
            <ul className="space-y-3">
              <li>
                <Link
                  to="/"
                  className="text-sm text-gray-400 hover:text-white transition-colors duration-200"
                >
                  {t('nav.home')}
                </Link>
              </li>
              <li>
                <Link
                  to="/listings"
                  className="text-sm text-gray-400 hover:text-white transition-colors duration-200"
                >
                  {t('nav.listings')}
                </Link>
              </li>
              <li>
                <Link
                  to="/map"
                  className="text-sm text-gray-400 hover:text-white transition-colors duration-200"
                >
                  {t('nav.map')}
                </Link>
              </li>
              <li>
                <Link
                  to="/admin"
                  className="text-sm text-gray-400 hover:text-white transition-colors duration-200"
                >
                  {t('nav.admin')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3 - Contact */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-300 mb-4">
              {t('footer.contactUs')}
            </h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-primary-400 shrink-0 mt-0.5" />
                <span className="text-sm text-gray-400">{t('footer.address')}</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-primary-400 shrink-0" />
                <a
                  href="tel:+22890000000"
                  className="text-sm text-gray-400 hover:text-white transition-colors duration-200"
                >
                  +228 90 00 00 00
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-primary-400 shrink-0" />
                <a
                  href="mailto:contact@togologement.com"
                  className="text-sm text-gray-400 hover:text-white transition-colors duration-200"
                >
                  contact@togologement.com
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4 - Newsletter */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-300 mb-4">
              {t('footer.newsletter')}
            </h3>
            <p className="text-sm text-gray-400 mb-4">
              {t('footer.newsletterSub')}
            </p>
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t('footer.emailPlaceholder')}
                required
                className="flex-1 rounded-lg bg-gray-800 px-4 py-2.5 text-sm text-white placeholder:text-gray-500 border border-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
              />
              <button
                type="submit"
                className="rounded-lg bg-primary-600 px-4 py-2.5 text-white hover:bg-primary-700 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 focus:ring-offset-gray-900"
                aria-label={t('footer.subscribe')}
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 border-t border-gray-800 pt-8">
          <p className="text-center text-sm text-gray-500">
            &copy; {new Date().getFullYear()} TogoLogement. {t('footer.rights')}.
          </p>
        </div>
      </div>
    </footer>
  )
}
