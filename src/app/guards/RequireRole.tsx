import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { type AuthState, useAuthStore } from '../../features/auth/store/authStore'

export function RequireRole({
  allow,
  children,
}: {
  allow: string[]
  children: ReactNode
}) {
  const role = useAuthStore((s: AuthState) => s.user?.role)

  if (!role) return <Navigate to="/login" replace />
  if (!allow.includes(role)) return <Navigate to="/login" replace />

  return children
}
