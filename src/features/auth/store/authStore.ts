import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { apiLogin, apiMe, apiRegister } from '../../../api/auth'

export type AuthUser = {
  id: string
  email: string
  role: string
  profileComplete?: boolean
  hasSeenProfileEdit?: boolean
  fullName?: string
  dob?: string
  studentId?: string
  phone?: string
  major?: string
  address?: string
}

export type AuthState = {
  isAuthenticated: boolean
  accessToken: string | null
  user: AuthUser | null
  setSession: (params: { accessToken: string; user: AuthUser }) => void
  clearSession: () => void
  login: (params: { email: string; password: string }) => Promise<AuthUser>
  register: (params: {
    fullName: string
    email: string
    password: string
    confirmPassword: string
    studentId: string
    phone: string
    major: string
    address: string
    agree: true
  }) => Promise<AuthUser>
  refreshMe: () => Promise<AuthUser>
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      isAuthenticated: false,
      accessToken: null,
      user: null,
      setSession: ({ accessToken, user }) =>
        set({ isAuthenticated: true, accessToken, user }),
      clearSession: () =>
        set({ isAuthenticated: false, accessToken: null, user: null }),
      login: async (params) => {
        const data = await apiLogin(params)
        set({ isAuthenticated: true, accessToken: data.accessToken, user: data.user })
        return data.user
      },
      register: async (params) => {
        const data = await apiRegister(params)
        return data.user
      },
      refreshMe: async () => {
        const token = get().accessToken
        if (!token) {
          throw new Error('No session')
        }
        const data = await apiMe()
        set({ isAuthenticated: true, user: data.user })
        return data.user
      },
    }),
    {
      name: 'swp-auth',
      partialize: (s) => ({
        isAuthenticated: s.isAuthenticated,
        accessToken: s.accessToken,
        user: s.user,
      }),
    }
  )
)
