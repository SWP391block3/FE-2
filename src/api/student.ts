import { http } from './http'

export type StudentProfilePayload = {
  fullName: string
  major: string
  dob: string
  address: string
  phone: string
  studentId: string
}

export type StudentProfileUpdateResponse = {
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

export async function apiStudentUpdateProfile(
  payload: StudentProfilePayload
): Promise<StudentProfileUpdateResponse> {
  const { data } = await http.patch<StudentProfileUpdateResponse>(
    '/api/student/profile',
    payload
  )
  return data
}

export type StudentClubListItem = {
  id: string
  name: string
  description: string
  status: 'NONE' | 'PENDING' | 'ACTIVE' | 'REJECTED' | 'LEFT'
}

export async function apiStudentListClubs(params: { q?: string }) {
  const { data } = await http.get<{ items: StudentClubListItem[] }>('/api/student/clubs', {
    params,
  })
  return data
}

export async function apiStudentEnroll(clubId: string) {
  const { data } = await http.post<{ membership: { id: string; status: string } }>(
    `/api/student/clubs/${clubId}/enroll`,
    {}
  )
  return data
}

export type EnrollFormField = {
  id: string
  label: string
  type: 'text' | 'textarea' | 'select' | 'radio' | 'checkbox'
  required: boolean
  options: string[]
}

export async function apiStudentGetEnrollForm(clubId: string) {
  const { data } = await http.get<{ club: { id: string; name: string }; form: { fields: EnrollFormField[] } }>(
    `/api/student/clubs/${clubId}/enroll-form`
  )
  return data
}

export async function apiStudentSubmitEnroll(clubId: string, payload: { answers: Array<{ fieldId: string; value: any }> }) {
  const { data } = await http.post<{ membership: { id: string; status: string } }>(
    `/api/student/clubs/${clubId}/enroll/submit`,
    payload
  )
  return data
}

export type StudentEventItem = {
  id: string
  title: string
  description: string
  location: string
  startAt: string
  endAt: string
  isPaid: boolean
  price: number
  paymentActive?: boolean
  paymentDeadlineAt?: string | null
  my: null | {
    status: 'REGISTERED' | 'CHECKED_IN' | 'CANCELED'
    cancelReason?: string | null
    canceledAt?: string | null
    checkedInAt: string | null
    attendanceStatus?: 'PRESENT' | 'ABSENT' | null
    attendanceMarkedAt?: string | null
    payment: null | {
      status: 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED'
      checkoutUrl: string
      qrCode: string
    }
    feedback: null | { rating: number; comment: string; submittedAt: string }
  }
}

export async function apiStudentListClubEvents(clubId: string) {
  const { data } = await http.get<{ items: StudentEventItem[] }>(`/api/student/clubs/${clubId}/events`)
  return data
}

export type StudentClubMemberDto = {
  id: string
  email: string
  fullName: string | null
  studentId: string | null
  major: string | null
}

export async function apiStudentListClubMembers(clubId: string) {
  const { data } = await http.get<{ items: StudentClubMemberDto[] }>(`/api/student/clubs/${clubId}/members`)
  return data
}

export async function apiStudentSubmitReport(
  clubId: string,
  payload: { reportedUserId: string; text: string; images?: string[] }
) {
  const { data } = await http.post<{ report: { id: string; createdAt: string } }>(
    `/api/student/clubs/${clubId}/reports`,
    payload
  )
  return data
}

export async function apiStudentRegisterEvent(eventId: string) {
  const { data } = await http.post<{ registration: { id: string; status: string } }>(
    `/api/student/events/${eventId}/register`,
    {}
  )
  return data
}

export async function apiStudentPayEvent(eventId: string) {
  const { data } = await http.post<{
    payment: { id: string; status: string; checkoutUrl: string; qrCode: string; orderCode?: number }
  }>(`/api/student/events/${eventId}/pay`, {})
  return data
}

export async function apiStudentGetEventPaymentStatus(eventId: string) {
  const { data } = await http.get<{
    payment: null | { id: string; status: string; checkoutUrl: string; qrCode: string; orderCode?: number }
  }>(`/api/student/events/${eventId}/payment-status`)
  return data
}

export async function apiStudentCheckInEvent(eventId: string) {
  const { data } = await http.post<{ ok: true }>(`/api/student/events/${eventId}/checkin`, {})
  return data
}

export async function apiStudentSubmitFeedback(eventId: string, payload: { rating: number; comment?: string }) {
  const { data } = await http.post<{ ok: true }>(`/api/student/events/${eventId}/feedback`, payload)
  return data
}

export type StudentClubNotificationItem = {
  id: string
  title: string
  content: string
  isPinned: boolean
  createdAt: string
}

export async function apiStudentListClubNotifications(clubId: string) {
  const { data } = await http.get<{ items: StudentClubNotificationItem[] }>(
    `/api/student/clubs/${clubId}/notifications`
  )
  return data
}

export type StudentMembershipItem = {
  id: string
  status: string
  createdAt: string
  club: null | { id: string; name: string; description: string }
}

export async function apiStudentMyMemberships() {
  const { data } = await http.get<{ items: StudentMembershipItem[] }>('/api/student/memberships')
  return data
}

export async function apiStudentMarkProfileEditSeen() {
  const { data } = await http.post<StudentProfileUpdateResponse>('/api/student/profile/seen')
  return data
}

export type StudentGlobalNotificationItem = {
  id: string
  clubId: string
  title: string
  content: string
  isPinned: boolean
  createdAt: string
}

export async function apiStudentListMyNotifications() {
  const { data } = await http.get<{ items: StudentGlobalNotificationItem[] }>('/api/student/notifications')
  return data
}
