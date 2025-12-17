import { http } from './http'

export type LeaderClubDto = {
  id: string
  name: string
  description?: string
  isActive?: boolean
}

export type LeaderDashboardDto = {
  club: { id: string; name: string }
  stats: {
    membersActive: number
    membersPending: number
    events: number
    expenses: number
    revenue: number
  }
}

export type LeaderMemberDto = {
  id: string
  status: 'PENDING' | 'ACTIVE' | 'REJECTED' | 'LEFT'
  createdAt: string
  user: null | {
    id: string
    email: string
    role: string
    studentId: string | null
    phone: string | null
    major: string | null
    fullName: string | null
  }
  enrollSubmission: {
    answers: Array<{ fieldId: string; value: any }>
    submittedAt: string | null
  }
}

export async function apiLeaderDashboard() {
  const { data } = await http.get<LeaderDashboardDto>('/api/leader/dashboard')
  return data
}

export async function apiLeaderClub() {
  const { data } = await http.get<{ club: LeaderClubDto }>('/api/leader/club')
  return data
}

export async function apiLeaderMembers(params: { status?: string }) {
  const { data } = await http.get<{ items: LeaderMemberDto[] }>('/api/leader/members', {
    params,
  })
  return data
}

export async function apiLeaderApproveMembership(membershipId: string) {
  const { data } = await http.post<{ ok: true }>(
    `/api/leader/memberships/${membershipId}/approve`,
    {}
  )
  return data
}

export async function apiLeaderRejectMembership(membershipId: string, params?: { reason?: string }) {
  const { data } = await http.post<{ ok: true }>(
    `/api/leader/memberships/${membershipId}/reject`,
    params ?? {}
  )
  return data
}

export async function apiLeaderKickMembership(membershipId: string, payload?: { note?: string }) {
  const { data } = await http.post<{ ok: true }>(
    `/api/leader/memberships/${membershipId}/kick`,
    payload ?? {}
  )
  return data
}

export type LeaderMembershipDetailDto = {
  membership: {
    id: string
    status: 'PENDING' | 'ACTIVE' | 'REJECTED' | 'LEFT'
    createdAt: string
    updatedAt: string
    user: null | {
      id: string
      email: string
      role: string
      fullName: string | null
      studentId: string | null
      phone: string | null
      major: string | null
      address: string | null
      dob: string | null
      cohort: string | null
      isActive: boolean
      profileComplete: boolean
      createdAt: string
      updatedAt: string
    }
    enrollSubmission: {
      answers: Array<{ fieldId: string; value: any }>
      submittedAt: string | null
    }
  }
}

export async function apiLeaderMembershipDetail(membershipId: string) {
  const { data } = await http.get<LeaderMembershipDetailDto>(`/api/leader/memberships/${membershipId}`)
  return data
}

export type LeaderEnrollFormField = {
  id: string
  label: string
  type: 'text' | 'textarea' | 'select' | 'radio' | 'checkbox'
  required: boolean
  options: string[]
}

export async function apiLeaderGetEnrollForm() {
  const { data } = await http.get<{ club: { id: string; name: string }; form: { fields: LeaderEnrollFormField[] } }>(
    '/api/leader/club/enroll-form'
  )
  return data
}

export async function apiLeaderUpdateEnrollForm(payload: { fields: LeaderEnrollFormField[] }) {
  const { data } = await http.put<{ ok: true }>('/api/leader/club/enroll-form', payload)
  return data
}

export type LeaderProfileUpdateResponse = {
  user: {
    id: string
    email: string
    role: string
    profileComplete: boolean
    hasSeenProfileEdit: boolean
    fullName: string
    dob: string
    studentId: string
    phone: string
    major: string
    address: string
  }
}

export async function apiLeaderUpdateProfile(payload: {
  fullName: string
  major: string
  dob: string
  address: string
  phone: string
  studentId: string
}) {
  const { data } = await http.patch<LeaderProfileUpdateResponse>('/api/leader/profile', payload)
  return data
}

export type LeaderEventDto = {
  id: string
  title: string
  description: string
  location: string
  startAt: string
  endAt: string
  isPaid: boolean
  price: number
  minParticipants?: number
  registeredCount?: number
  paymentActive?: boolean
  paymentDeadlineAt?: string | null
  createdAt?: string
}

export async function apiLeaderActivateEventPayment(eventId: string) {
  const { data } = await http.post<{ ok: true; paymentActive: boolean; paymentDeadlineAt: string | null }>(
    `/api/leader/events/${eventId}/activate-payment`,
    {}
  )
  return data
}

export type LeaderEventRegistrationDto = {
  id: string
  user: null | {
    id: string
    email: string
    fullName: string | null
    studentId: string | null
    phone?: string | null
  }
  registrationForm?: null | {
    fullName: string
    phone: string
    studentId: string
    submittedAt: string | null
  }
  status: 'REGISTERED' | 'CHECKED_IN' | 'CANCELED'
  attendanceStatus: 'PRESENT' | 'ABSENT' | null
  attendanceMarkedAt: string | null
  checkedInAt: string | null
  payment: null | { status: 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED'; amount: number }
  feedback: null | { rating: number; comment: string; submittedAt: string }
}

export async function apiLeaderEventRegistrations(eventId: string) {
  const { data } = await http.get<{
    event: LeaderEventDto
    items: LeaderEventRegistrationDto[]
  }>(`/api/leader/events/${eventId}/registrations`)
  return data
}

export async function apiLeaderMarkAttendance(
  eventId: string,
  registrationId: string,
  attendanceStatus: 'PRESENT' | 'ABSENT' | null
) {
  const { data } = await http.post<{ ok: true }>(
    `/api/leader/events/${eventId}/registrations/${registrationId}/attendance`,
    { attendanceStatus }
  )
  return data
}

export type LeaderReportSummaryItem = {
  reportedUser: {
    id: string
    email: string | null
    fullName: string | null
    studentId: string | null
  }
  reportCount: number
  lastAt: string | null
}

export async function apiLeaderReportSummary() {
  const { data } = await http.get<{ items: LeaderReportSummaryItem[] }>('/api/leader/reports/summary')
  return data
}

export type LeaderReportDetailDto = {
  id: string
  reportedUserId: string
  reporterUser: null | {
    id: string
    email: string
    fullName: string | null
    studentId: string | null
  }
  text: string
  images: string[]
  createdAt: string
}

export async function apiLeaderReports(reportedUserId: string) {
  const { data } = await http.get<{ items: LeaderReportDetailDto[] }>('/api/leader/reports', {
    params: { reportedUserId },
  })
  return data
}

export async function apiLeaderListEvents() {
  const { data } = await http.get<{ items: LeaderEventDto[] }>('/api/leader/events')
  return data
}

export async function apiLeaderCreateEvent(payload: {
  title: string
  description?: string
  location?: string
  startAt: string
  endAt: string
  isPaid: boolean
  price?: number
  minParticipants?: number
}) {
  const { data } = await http.post<{ event: LeaderEventDto }>('/api/leader/events', payload)
  return data
}

export async function apiLeaderUpdateEvent(
  eventId: string,
  payload: {
    title: string
    description?: string
    location?: string
    startAt: string
    endAt: string
    isPaid: boolean
    price?: number
    minParticipants?: number
  }
) {
  const { data } = await http.put<{ ok: true }>(`/api/leader/events/${eventId}`, payload)
  return data
}

export async function apiLeaderDeleteEvent(eventId: string) {
  const { data } = await http.delete<{ ok: true }>(`/api/leader/events/${eventId}`)
  return data
}

export type LeaderNotificationDto = {
  id: string
  title: string
  content: string
  isPinned: boolean
  createdAt: string
  updatedAt?: string
}

export async function apiLeaderListNotifications() {
  const { data } = await http.get<{ items: LeaderNotificationDto[] }>('/api/leader/notifications')
  return data
}

export async function apiLeaderCreateNotification(payload: {
  title: string
  content: string
  isPinned?: boolean
}) {
  const { data } = await http.post<{ notification: LeaderNotificationDto }>(
    '/api/leader/notifications',
    payload
  )
  return data
}

export async function apiLeaderUpdateNotification(
  notificationId: string,
  payload: { title?: string; content?: string; isPinned?: boolean }
) {
  const { data } = await http.put<{ ok: true }>(
    `/api/leader/notifications/${notificationId}`,
    payload
  )
  return data
}

export async function apiLeaderDeleteNotification(notificationId: string) {
  const { data } = await http.delete<{ ok: true }>(`/api/leader/notifications/${notificationId}`)
  return data
}
