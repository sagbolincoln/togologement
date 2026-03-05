import { createBrowserRouter } from 'react-router-dom'
import RootLayout from '../layouts/RootLayout'
import AdminLayout from '../layouts/AdminLayout'
import OwnerLayout from '../layouts/OwnerLayout'
import TenantLayout from '../layouts/TenantLayout'
import HomePage from '../pages/HomePage'
import ListingsPage from '../pages/ListingsPage'
import PropertyDetailPage from '../pages/PropertyDetailPage'
import MapPage from '../pages/MapPage'
import AdminDashboard from '../pages/AdminDashboard'
import AdminPropertyForm from '../pages/AdminPropertyForm'
import AdminUsers from '../pages/AdminUsers'
import OwnerDashboard from '../pages/OwnerDashboard'
import OwnerPropertyForm from '../pages/OwnerPropertyForm'
import TenantDashboard from '../pages/TenantDashboard'
import TenantContracts from '../pages/TenantContracts'
import LoginPage from '../pages/LoginPage'
import RegisterPage from '../pages/RegisterPage'
import NotFoundPage from '../pages/NotFoundPage'
import ProtectedRoute from '../components/common/ProtectedRoute'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'listings', element: <ListingsPage /> },
      { path: 'property/:id', element: <PropertyDetailPage /> },
      { path: 'map', element: <MapPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/register',
    element: <RegisterPage />,
  },
  {
    path: '/admin',
    element: (
      <ProtectedRoute requiredRole="admin">
        <AdminLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <AdminDashboard /> },
      { path: 'new', element: <AdminPropertyForm /> },
      { path: 'edit/:id', element: <AdminPropertyForm /> },
      { path: 'users', element: <AdminUsers /> },
    ],
  },
  {
    path: '/owner',
    element: (
      <ProtectedRoute requiredRole="owner">
        <OwnerLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <OwnerDashboard /> },
      { path: 'new', element: <OwnerPropertyForm /> },
      { path: 'edit/:id', element: <OwnerPropertyForm /> },
    ],
  },
  {
    path: '/tenant',
    element: (
      <ProtectedRoute>
        <TenantLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <TenantDashboard /> },
      { path: 'contracts', element: <TenantContracts /> },
    ],
  },
])
