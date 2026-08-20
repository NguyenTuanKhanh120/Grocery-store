import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../services/AuthContext'

export function ProtectedRoute() {
  return useAuth().session ? <Outlet /> : <Navigate to="/login" replace />
}

export function AdminRoute() {
  const { user } = useAuth()
  return user?.role === 'ADMIN' ? <Outlet /> : <Navigate to="/pos" replace />
}
