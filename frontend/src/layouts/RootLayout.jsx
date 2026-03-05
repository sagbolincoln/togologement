import { useEffect } from 'react'
import { Outlet, ScrollRestoration } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import Navbar from '../components/common/Navbar'
import Footer from '../components/common/Footer'
import { usePropertyStore } from '../store/usePropertyStore'

export default function RootLayout() {
  const initialize = usePropertyStore((s) => s.initialize)

  useEffect(() => {
    initialize()
  }, [initialize])

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            borderRadius: '0.75rem',
            padding: '12px 16px',
            fontSize: '14px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
          },
          success: {
            style: { border: '1px solid #bbf7d0', background: '#f0fdf4' },
            iconTheme: { primary: '#16a34a', secondary: '#f0fdf4' },
          },
          error: {
            style: { border: '1px solid #fecaca', background: '#fef2f2' },
            iconTheme: { primary: '#dc2626', secondary: '#fef2f2' },
          },
        }}
      />
      <ScrollRestoration />
    </div>
  )
}
