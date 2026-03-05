import { Navigate } from 'react-router-dom'
import { useAuthStore } from '../../store/useAuthStore'

export default function ProtectedRoute({ children, requiredRole }) {
  const { user, role, loading } = useAuthStore()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (requiredRole && role !== requiredRole) {
    // Redirect to appropriate dashboard
    if (role === 'admin') return <Navigate to="/admin" replace />
    if (role === 'owner') return <Navigate to="/owner" replace />
    return <Navigate to="/login" replace />
  }

  return children
}
