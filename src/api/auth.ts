import { http } from './http'

export type AuthUserDto = {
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

export type AuthSessionDto = {
  accessToken: string
  user: AuthUserDto
}

export async function apiLogin(params: { email: string; password: string }) {
  const { data } = await http.post<AuthSessionDto>('/api/auth/login', params)
  return data
}

export async function apiRegister(params: {
  fullName: string
  email: string
  password: string
  confirmPassword: string
  studentId: string
  phone: string
  major: string
  address: string
  agree: true
}) {
  const { data } = await http.post<AuthSessionDto>('/api/auth/register', params)
  return data
}

export async function apiMe() {
  const { data } = await http.get<{ user: AuthUserDto }>('/api/auth/me')
  return data
}
