import { http } from './http'

export type AdminUserDto = {
  id: string
  email: string
  role: 'STUDENT' | 'LEADER' | 'ADMIN'
  isActive?: boolean
  profileComplete?: boolean
  leaderOfClubId?: string | null
  createdAt?: string
}

export type AdminClubStatsDto = {
  clubId: string
  name: string
  leaderId: string | null
  revenue: number
  expenses: number
  members: number
}

export type AdminDashboardDto = {
  totals: {
    users: number
    clubs: number
  }
  usersByRole: {
    STUDENT: number
    LEADER: number
    ADMIN: number
  }
  clubs: AdminClubStatsDto[]
}

export type AdminClubEventDto = {
  id: string
  title: string
  startAt: string
  endAt: string
  isPaid: boolean
  price: number
  createdAt: string
}

export type AdminClubDashboardDto = {
  club: {
    id: string
    name: string
  }
  stats: {
    members: number
    expenses: number
    revenue: number
    events: number
  }
  events: AdminClubEventDto[]
}

export async function apiAdminDashboard() {
  const { data } = await http.get<AdminDashboardDto>('/api/admin/dashboard')
  return data
}

export async function apiAdminClubDashboard(clubId: string) {
  const { data } = await http.get<AdminClubDashboardDto>(`/api/admin/clubs/${clubId}/dashboard`)
  return data
}

export async function apiAdminListUsers(params: { role?: string; search?: string }) {
  const { data } = await http.get<{ items: AdminUserDto[] }>('/api/admin/users', {
    params,
  })
  return data
}

export async function apiAdminCreateUser(params: {
  email: string
  password: string
  role: 'STUDENT' | 'LEADER' | 'ADMIN'
  studentId?: string
  phone?: string
  major?: string
  address?: string
}) {
  const { data } = await http.post<{ user: AdminUserDto }>('/api/admin/users', params)
  return data
}

export async function apiAdminUpdateUser(userId: string, params: Partial<AdminUserDto>) {
  const { data } = await http.patch<{ user: AdminUserDto }>(`/api/admin/users/${userId}`, params)
  return data
}

export async function apiAdminDisableUser(userId: string) {
  const { data } = await http.delete<{ user: AdminUserDto }>(`/api/admin/users/${userId}`)
  return data
}

export type AdminUserDetailDto = {
  user: {
    id: string
    email: string
    role: 'STUDENT' | 'LEADER' | 'ADMIN'
    isActive: boolean
    profileComplete: boolean
    leaderOfClubId: string | null
    leaderOfClub: null | { id: string; name: string }
    memberOfClubs?: { id: string; name: string }[]
    fullName: string | null
    cohort: string | null
    dob: string | null
    studentId: string | null
    phone: string | null
    major: string | null
    address: string | null
    createdAt: string
    updatedAt: string
  }
}

export async function apiAdminUserDetail(userId: string) {
  const { data } = await http.get<AdminUserDetailDto>(`/api/admin/users/${userId}`)
  return data
}

export type CreateClubWithLeaderPayload = {
  club: {
    name: string
    description?: string
    tags?: string[]
    coverImageUrl?: string
    bannerImageUrl?: string
    galleryImageUrls?: string[]
    socials?: {
      facebookUrl?: string
      instagramUrl?: string
      tiktokUrl?: string
      discordUrl?: string
      websiteUrl?: string
    }
    contact?: {
      email?: string
      phone?: string
    }
    location?: {
      campus?: string
      building?: string
      room?: string
      address?: string
      mapUrl?: string
    }
    meetingSchedule?: string
    highlights?: string[]
  }
  leader: { email: string; password: string }
}

export async function apiAdminCreateClubWithLeader(payload: CreateClubWithLeaderPayload) {
  const { data } = await http.post<{ club: any }>('/api/admin/clubs', payload)
  return data
}

export async function apiAdminListClubs() {
  const { data } = await http.get<{ items: any[] }>('/api/admin/clubs')
  return data
}
