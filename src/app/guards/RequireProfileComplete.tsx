import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { type AuthState, useAuthStore } from '../../features/auth/store/authStore'

export function RequireProfileComplete({ children }: { children: ReactNode }) {
  const profileComplete = useAuthStore((s: AuthState) => s.user?.profileComplete)
  const location = useLocation()

  if (!profileComplete) {
    return (
      <Navigate
        to="/profile/edit"
        replace
        state={{ from: location.pathname }}
      />
    )
  }

  return children
}
