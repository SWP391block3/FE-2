import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { type AuthState, useAuthStore } from '../../features/auth/store/authStore'

export function RequireAuth({ children }: { children: ReactNode }) {
  const isAuthenticated = useAuthStore((s: AuthState) => s.isAuthenticated)
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  return children
}
