import { useState, useEffect } from 'react'
import { NavLink, Link, useSearchParams, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Home, Menu, X, LogIn, User, LogOut, KeyRound } from 'lucide-react'
import { useUIStore } from '../../store/useUIStore'
import { useAuthStore } from '../../store/useAuthStore'
import { cn } from '../../utils/cn'
import LanguageSwitcher from './LanguageSwitcher'

const navItems = [
  { to: '/', labelKey: 'nav.home' },
  { to: '/listings', labelKey: 'nav.listings' },
  { to: '/listings?listingType=location', labelKey: 'listingType.location', listingType: 'location' },
  { to: '/listings?listingType=achat', labelKey: 'listingType.achat', listingType: 'achat' },
  { to: '/map', labelKey: 'nav.map' },
]

export default function Navbar() {
  const { t } = useTranslation()
  const { mobileMenuOpen, toggleMobileMenu, closeMobileMenu } = useUIStore()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const user = useAuthStore((s) => s.user)
  const role = useAuthStore((s) => s.role)
  const logout = useAuthStore((s) => s.logout)
  const [scrolled, setScrolled] = useState(false)

  const dashboardPath = role === 'admin' ? '/admin' : role === 'owner' ? '/owner' : '/tenant'
  const dashboardLabel = role === 'admin' ? t('nav.admin') : role === 'owner' ? t('nav.mySpace') : t('nav.myRentals')

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Close mobile menu on route change via resize
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        closeMobileMenu()
      }
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [closeMobileMenu])

  const linkClasses = ({ isActive }) =>
    cn(
      'text-sm font-medium transition-colors duration-200 px-3 py-2 rounded-lg',
      isActive
        ? 'text-primary-600 bg-primary-50'
        : 'text-gray-600 hover:text-primary-600 hover:bg-gray-50'
    )

  const mobileLinkClasses = ({ isActive }) =>
    cn(
      'block text-base font-medium transition-colors duration-200 px-4 py-3 rounded-lg',
      isActive
        ? 'text-primary-600 bg-primary-50'
        : 'text-gray-600 hover:text-primary-600 hover:bg-gray-50'
    )

  return (
    <nav
      className={cn(
        'sticky top-0 z-40 w-full bg-white transition-shadow duration-300',
        scrolled && 'shadow-md'
      )}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <NavLink
            to="/"
            onClick={closeMobileMenu}
            className="flex items-center gap-2 text-xl font-bold text-primary-600"
          >
            <Home className="h-6 w-6" />
            <span>TogoLogement</span>
          </NavLink>

          {/* Desktop navigation */}
          <div className="hidden md:flex md:items-center md:gap-1">
            {navItems.map((item) => {
              if (item.listingType) {
                const isActive = location.pathname === '/listings' && searchParams.get('listingType') === item.listingType
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={cn(
                      'text-sm font-medium transition-colors duration-200 px-3 py-2 rounded-lg',
                      isActive
                        ? 'text-primary-600 bg-primary-50'
                        : 'text-gray-600 hover:text-primary-600 hover:bg-gray-50'
                    )}
                  >
                    {t(item.labelKey)}
                  </Link>
                )
              }
              return (
                <NavLink key={item.to} to={item.to} end={item.to === '/'} className={linkClasses}>
                  {t(item.labelKey)}
                </NavLink>
              )
            })}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-3">
            <LanguageSwitcher className="hidden sm:inline-flex" />

            {/* Auth section - Desktop */}
            <div className="hidden md:flex items-center gap-2">
              {user ? (
                <>
                  {role !== 'admin' && (
                    <Link
                      to="/tenant"
                      className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-primary-600 px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <KeyRound className="h-4 w-4" />
                      {t('nav.myRentals')}
                    </Link>
                  )}
                  <Link
                    to={dashboardPath}
                    className="inline-flex items-center gap-2 text-sm font-medium text-primary-600 hover:text-primary-700 px-3 py-2 rounded-lg hover:bg-primary-50 transition-colors"
                  >
                    <User className="h-4 w-4" />
                    {dashboardLabel}
                  </Link>
                  <button
                    onClick={logout}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-red-600 px-2 py-2 rounded-lg hover:bg-red-50 transition-colors"
                    title={t('nav.logout')}
                  >
                    <LogOut className="h-4 w-4" />
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-primary-600 px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <LogIn className="h-4 w-4" />
                    {t('nav.login')}
                  </Link>
                  <Link
                    to="/register"
                    className="inline-flex items-center gap-2 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 px-4 py-2 rounded-lg transition-colors"
                  >
                    {t('nav.register')}
                  </Link>
                </>
              )}
            </div>

            {/* Mobile hamburger */}
            <button
              onClick={toggleMobileMenu}
              className="inline-flex md:hidden items-center justify-center rounded-lg p-2 text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <div
        className={cn(
          'md:hidden overflow-hidden transition-all duration-300 ease-in-out',
          mobileMenuOpen ? 'max-h-96 border-t border-gray-100' : 'max-h-0'
        )}
      >
        <div className="space-y-1 px-4 py-3">
          {navItems.map((item) => {
            if (item.listingType) {
              const isActive = location.pathname === '/listings' && searchParams.get('listingType') === item.listingType
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={closeMobileMenu}
                  className={cn(
                    'block text-base font-medium transition-colors duration-200 px-4 py-3 rounded-lg',
                    isActive
                      ? 'text-primary-600 bg-primary-50'
                      : 'text-gray-600 hover:text-primary-600 hover:bg-gray-50'
                  )}
                >
                  {t(item.labelKey)}
                </Link>
              )
            }
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={mobileLinkClasses}
                onClick={closeMobileMenu}
              >
                {t(item.labelKey)}
              </NavLink>
            )
          })}

          {/* Auth section - Mobile */}
          <div className="border-t border-gray-100 mt-2 pt-2">
            {user ? (
              <>
                {role !== 'admin' && (
                  <Link
                    to="/tenant"
                    onClick={closeMobileMenu}
                    className="flex items-center gap-3 px-4 py-3 text-base font-medium text-gray-600 hover:bg-gray-50 rounded-lg transition-colors"
                  >
                    <KeyRound className="h-5 w-5" />
                    {t('nav.myRentals')}
                  </Link>
                )}
                <Link
                  to={dashboardPath}
                  onClick={closeMobileMenu}
                  className="flex items-center gap-3 px-4 py-3 text-base font-medium text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                >
                  <User className="h-5 w-5" />
                  {dashboardLabel}
                </Link>
                <button
                  onClick={() => { logout(); closeMobileMenu() }}
                  className="flex items-center gap-3 w-full text-left px-4 py-3 text-base font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <LogOut className="h-5 w-5" />
                  {t('nav.logout')}
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={closeMobileMenu}
                  className="flex items-center gap-3 px-4 py-3 text-base font-medium text-gray-600 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  <LogIn className="h-5 w-5" />
                  {t('nav.login')}
                </Link>
                <Link
                  to="/register"
                  onClick={closeMobileMenu}
                  className="flex items-center gap-3 px-4 py-3 text-base font-medium text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                >
                  <User className="h-5 w-5" />
                  {t('nav.register')}
                </Link>
              </>
            )}
          </div>

          <div className="pt-2 px-4">
            <LanguageSwitcher className="sm:hidden" />
          </div>
        </div>
      </div>
    </nav>
  )
}
