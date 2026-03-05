import { useEffect } from 'react'
import { Outlet, NavLink, ScrollRestoration } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useTranslation } from 'react-i18next'
import { LayoutDashboard, Plus, Home, ArrowLeft, LogOut } from 'lucide-react'
import { cn } from '../utils/cn'
import LanguageSwitcher from '../components/common/LanguageSwitcher'
import { useAuthStore } from '../store/useAuthStore'

export default function OwnerLayout() {
  const { t } = useTranslation()
  const { user, logout } = useAuthStore()

  const handleLogout = () => {
    logout()
    window.location.href = '/login'
  }

  const navItems = [
    { to: '/owner', icon: LayoutDashboard, label: t('owner.dashboard'), end: true },
    { to: '/owner/new', icon: Plus, label: t('owner.addProperty'), end: false },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <NavLink to="/" className="text-gray-500 hover:text-gray-700 transition-colors">
              <ArrowLeft className="h-5 w-5" />
            </NavLink>
            <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <Home className="h-5 w-5 text-primary-600" />
              {t('owner.title')}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            {user && (
              <span className="text-sm text-gray-600 hidden sm:block">{user.name}</span>
            )}
            <LanguageSwitcher />
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <nav className="flex gap-2 mb-6">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-colors',
                  isActive
                    ? 'bg-primary-600 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                )
              }
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <Outlet />
      </div>
      <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
      <ScrollRestoration />
    </div>
  )
}
