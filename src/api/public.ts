import { http } from './http'

export type PublicClubItem = {
  id: string
  name: string
  description: string
  isActive: boolean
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

export type PublicEventItem = {
  id: string
  title: string
  description: string
  location: string
  startAt: string
  endAt: string
  isPaid: boolean
  price: number
  club: null | { id: string; name: string }
}

export type PublicEventDetail = PublicEventItem & {
  my?: null | {
    status: 'REGISTERED' | 'CHECKED_IN' | 'CANCELED'
    attendanceStatus: 'PRESENT' | 'ABSENT' | null
    attendanceMarkedAt: string | null
    checkedInAt: string | null
  }
}

export async function apiPublicStats() {
  const { data } = await http.get<{ totals: { clubs: number; students: number; events: number } }>(
    '/api/public/stats'
  )
  return data
}

export async function apiPublicListClubs(params?: { q?: string; limit?: number }) {
  const { data } = await http.get<{ items: PublicClubItem[] }>('/api/public/clubs', { params })
  return data
}

export async function apiPublicGetClubDetail(clubId: string) {
  const { data } = await http.get<{ club: PublicClubItem }>(`/api/public/clubs/${clubId}`)
  return data
}

export async function apiPublicListEvents(params?: { limit?: number }) {
  const { data } = await http.get<{ items: PublicEventItem[] }>('/api/public/events', { params })
  return data
}

export async function apiPublicGetEventDetail(eventId: string) {
  const { data } = await http.get<{ event: PublicEventDetail }>(`/api/public/events/${eventId}`)
  return data
}
