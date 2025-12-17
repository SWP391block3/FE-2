import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  apiStudentListClubNotifications,
  apiStudentListClubMembers,
  apiStudentListClubEvents,
  apiStudentMyMemberships,
  apiStudentPayEvent,
  apiStudentGetEventPaymentStatus,
  apiStudentRegisterEvent,
  apiStudentSubmitReport,
  apiStudentSubmitFeedback,
  type StudentClubNotificationItem,
  type StudentClubMemberDto,
  type StudentEventItem,
} from '../../../../api/student'
import { useAuthStore } from '../../../auth/store/authStore'
import { QRCodeCanvas } from 'qrcode.react'

export function StudentClubDashboardPage() {
  const { clubId } = useParams()
  const navigate = useNavigate()

  const qc = useQueryClient()

  const user = useAuthStore((s) => s.user)

  const [pendingRegisterEvent, setPendingRegisterEvent] = useState<null | {
    id: string
    title: string
    isPaid: boolean
    price: number
    startAt: string
    endAt: string
    location: string
  }>(null)

  const [pendingPayEvent, setPendingPayEvent] = useState<null | {
    id: string
    title: string
    price: number
    startAt: string
    endAt: string
    location: string
  }>(null)
  const [activePayment, setActivePayment] = useState<null | {
    eventId: string
    payment: { id: string; status: string; checkoutUrl: string; qrCode: string; orderCode?: number }
  }>(null)

  const [paymentSuccess, setPaymentSuccess] = useState(false)

  const [notifShownCount, setNotifShownCount] = useState(5)

  const membershipsQuery = useQuery({
    queryKey: ['student', 'memberships'],
    queryFn: apiStudentMyMemberships,
  })

  const myMembership = useMemo(() => {
    if (!clubId) return null
    return (membershipsQuery.data?.items ?? []).find((m) => m.club?.id === clubId) || null
  }, [clubId, membershipsQuery.data])

  const clubName = String(myMembership?.club?.name || '')

  const myStatus = String(myMembership?.status || 'NONE')

  const notificationsQuery = useQuery({
    queryKey: ['student', 'club-notifications', clubId],
    queryFn: async () => {
      if (!clubId) throw new Error('Missing clubId')
      return apiStudentListClubNotifications(clubId)
    },
    enabled: !!clubId && myStatus === 'ACTIVE',
  })

  useEffect(() => {
    setNotifShownCount(5)
  }, [clubId])

  const eventsQuery = useQuery({
    queryKey: ['student', 'club-events', clubId],
    queryFn: async () => {
      if (!clubId) throw new Error('Missing clubId')
      return apiStudentListClubEvents(clubId)
    },
    enabled: !!clubId && myStatus === 'ACTIVE',
  })

  const membersQuery = useQuery({
    queryKey: ['student', 'club-members', clubId],
    queryFn: async () => {
      if (!clubId) throw new Error('Missing clubId')
      return apiStudentListClubMembers(clubId)
    },
    enabled: !!clubId && myStatus === 'ACTIVE',
  })

  const registerMutation = useMutation({
    mutationFn: async (eventId: string) => apiStudentRegisterEvent(eventId),
    onSuccess: async () => {
      setPendingRegisterEvent(null)
      await qc.invalidateQueries({ queryKey: ['student', 'club-events'] })
    },
  })

  const payMutation = useMutation({
    mutationFn: async (eventId: string) => apiStudentPayEvent(eventId),
    onSuccess: async (data, eventId) => {
      setPendingPayEvent(null)
      setActivePayment({ eventId, payment: data.payment })
      await qc.invalidateQueries({ queryKey: ['student', 'club-events'] })
    },
  })

  const feedbackMutation = useMutation({
    mutationFn: async (params: { eventId: string; rating: number; comment: string }) =>
      apiStudentSubmitFeedback(params.eventId, {
        rating: params.rating,
        comment: params.comment || undefined,
      }),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['student', 'club-events'] })
    },
  })

  const [reportedUserId, setReportedUserId] = useState('')
  const [reportText, setReportText] = useState('')
  const [reportImages, setReportImages] = useState<string[]>([])
  const [reportOk, setReportOk] = useState(false)

  const submitReportMutation = useMutation({
    mutationFn: async () => {
      if (!clubId) throw new Error('Missing clubId')
      return apiStudentSubmitReport(clubId, {
        reportedUserId,
        text: reportText.trim(),
        images: reportImages,
      })
    },
    onSuccess: async () => {
      setReportOk(true)
      setReportText('')
      setReportImages([])
      setReportedUserId('')
      await qc.invalidateQueries({ queryKey: ['student', 'club-members', clubId] })
    },
  })

  const items = eventsQuery.data?.items ?? []
  const now = useMemo(() => new Date(), [])
  const clubMembers: StudentClubMemberDto[] = membersQuery.data?.items ?? []
  const clubMembersExceptMe = useMemo(() => {
    const meId = String(user?.id || '')
    return (clubMembers || []).filter((m) => String(m?.id || '') !== meId)
  }, [clubMembers, user?.id])

  useEffect(() => {
    if (!activePayment) return
    const item = items.find((e) => e.id === activePayment.eventId)
    if (item?.my?.payment?.status === 'PAID') {
      setActivePayment(null)
    }
  }, [activePayment, items])

  useEffect(() => {
    if (!clubId) return
    if (!activePayment) return
    if (activePayment.payment.status !== 'PENDING') return

    let stopped = false
    const t = window.setInterval(async () => {
      if (stopped) return
      try {
        const data = await apiStudentGetEventPaymentStatus(activePayment.eventId)
        const st = String(data?.payment?.status || '')
        if (st === 'PAID') {
          stopped = true
          window.clearInterval(t)
          setPaymentSuccess(true)
          setActivePayment(null)
          await qc.invalidateQueries({ queryKey: ['student', 'club-events', clubId] })
        }
      } catch {
        // ignore
      }
    }, 2500)

    return () => {
      stopped = true
      window.clearInterval(t)
    }
  }, [activePayment, clubId, qc])

  const hasPendingPayment = useMemo(() => {
    return items.some((e) => e.isPaid && e.my?.payment?.status === 'PENDING')
  }, [items])

  useEffect(() => {
    if (!hasPendingPayment) return
    const t = window.setInterval(() => {
      qc.invalidateQueries({ queryKey: ['student', 'club-events', clubId] })
    }, 5000)
    return () => window.clearInterval(t)
  }, [clubId, hasPendingPayment, qc])

  if (!clubId) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">Thiếu mã CLB.</div>
    )
  }

  if (membershipsQuery.isLoading) {
    return <div className="lb-card-muted p-5 text-sm text-slate-600">Đang tải...</div>
  }

  if (membershipsQuery.isError) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">Không tải được trạng thái tham gia.</div>
    )
  }

  if (myStatus !== 'ACTIVE') {
    const title =
      myStatus === 'PENDING'
        ? 'Bạn đã gửi đăng ký. Vui lòng chờ leader duyệt.'
        : myStatus === 'REJECTED'
          ? 'Đăng ký của bạn đã bị từ chối.'
          : myStatus === 'LEFT'
            ? 'Bạn đã rời CLB.'
            : 'Bạn chưa là thành viên của CLB này.'

    return (
      <div className="space-y-4">
        <div className="lb-card p-5">
          <div className="text-base font-semibold text-slate-900">Không thể truy cập Dashboard CLB</div>
          <div className="mt-2 text-sm text-slate-700">{title}</div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button className="lb-btn lb-btn-primary" type="button" onClick={() => navigate(`/clubs/${clubId}`)}>
              Về trang CLB
            </button>
            {(myStatus === 'REJECTED' || myStatus === 'LEFT' || myStatus === 'NONE') && (
              <button className="lb-btn-outline" type="button" onClick={() => navigate(`/clubs/${clubId}/enroll`)}>
                Gửi đăng ký lại
              </button>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {paymentSuccess && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          Thanh toán thành công.
        </div>
      )}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-600">Dashboard CLB</div>
          <div className="mt-3 text-sm text-slate-600">{clubName ? `CLB: ${clubName}` : `CLB: ${clubId}`}</div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="lb-card p-5">
          <div className="text-sm font-semibold text-slate-900">Thông báo</div>
          <div className="mt-1 text-sm text-slate-600">Thông báo ghim/quan trọng</div>
          <div className="mt-4">
            {notificationsQuery.isLoading && (
              <div className="lb-card-muted p-4 text-sm text-slate-600">Đang tải...</div>
            )}
            {notificationsQuery.isError && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                Không tải được thông báo.
              </div>
            )}

            {!notificationsQuery.isLoading && !notificationsQuery.isError &&
              (notificationsQuery.data?.items ?? []).length === 0 && (
                <div className="lb-card-muted p-4 text-sm text-slate-600">Chưa có thông báo.</div>
              )}

            {!notificationsQuery.isLoading && !notificationsQuery.isError && (notificationsQuery.data?.items ?? []).length > 0 && (
              <>
                <div className="max-h-[420px] space-y-2 overflow-auto pr-1">
                  {(notificationsQuery.data?.items ?? [])
                    .slice(0, notifShownCount)
                    .map((n: StudentClubNotificationItem) => (
                      <div key={n.id} className="rounded-xl border border-slate-200 bg-white p-3">
                        <div className="flex items-center gap-2">
                          {n.isPinned && (
                            <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white">GHIM</span>
                          )}
                          <div className="text-sm font-semibold text-slate-900">{n.title}</div>
                        </div>
                        <div className="mt-2 whitespace-pre-wrap text-sm text-slate-700">{n.content}</div>
                        <div className="mt-2 text-xs text-slate-500">
                          {new Date(n.createdAt).toLocaleString('vi-VN', { hour12: false })}
                        </div>
                      </div>
                    ))}
                </div>

                <div className="mt-3 flex flex-wrap justify-end gap-2">
                  {(notificationsQuery.data?.items ?? []).length > notifShownCount && (
                    <button
                      type="button"
                      className="lb-btn-outline"
                      onClick={() => setNotifShownCount((x) => x + 5)}
                    >
                      Xem thêm
                    </button>
                  )}
                  {notifShownCount > 5 && (
                    <button type="button" className="lb-btn-outline" onClick={() => setNotifShownCount(5)}>
                      Thu gọn
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>

        <div className="lb-card p-5">
          <div className="text-sm font-semibold text-slate-900">Thành viên</div>
          <div className="mt-1 text-sm text-slate-600">Danh sách thành viên</div>
          <div className="mt-4">
            {membersQuery.isLoading && <div className="lb-card-muted p-4 text-sm text-slate-600">Đang tải...</div>}
            {membersQuery.isError && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">Không tải được danh sách thành viên.</div>
            )}
            {!membersQuery.isLoading && !membersQuery.isError && clubMembers.length === 0 && (
              <div className="lb-card-muted p-4 text-sm text-slate-600">Chưa có thành viên.</div>
            )}
            {!membersQuery.isLoading && !membersQuery.isError && clubMembersExceptMe.length > 0 && (
              <div className="max-h-[420px] space-y-2 overflow-auto pr-1">
                {clubMembersExceptMe.map((m) => (
                  <div key={m.id} className="rounded-xl border border-slate-200 bg-white p-3">
                    <div className="text-sm font-semibold text-slate-900">{m.fullName || m.email}</div>
                    <div className="mt-0.5 text-xs text-slate-600">Ngành: {m.major || '—'}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="lb-card p-5">
          <div className="text-sm font-semibold text-slate-900">Sự kiện</div>
          <div className="mt-1 text-sm text-slate-600">Tổng hợp tất cả các sự kiện sắp tới</div>
          <div className="mt-4 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
            {eventsQuery.isLoading && <div className="text-sm text-slate-600">Đang tải...</div>}
            {eventsQuery.isError && (
              <div className="text-sm text-red-700">Không tải được sự kiện.</div>
            )}
            {!eventsQuery.isLoading && !eventsQuery.isError && items.length === 0 && (
              <div className="text-sm text-slate-600">Chưa có sự kiện.</div>
            )}

            {items.map((e) => (
              <EventCard
                key={e.id}
                item={e}
                now={now}
                busy={
                  registerMutation.isPending ||
                  payMutation.isPending ||
                  feedbackMutation.isPending
                }
                onRegister={() => {
                  setPendingRegisterEvent({
                    id: e.id,
                    title: e.title,
                    isPaid: !!e.isPaid,
                    price: e.price,
                    startAt: e.startAt,
                    endAt: e.endAt,
                    location: e.location || '',
                  })
                }}
                onPay={() => {
                  setPendingPayEvent({
                    id: e.id,
                    title: e.title,
                    price: e.price,
                    startAt: e.startAt,
                    endAt: e.endAt,
                    location: e.location || '',
                  })
                }}
                onSubmitFeedback={(rating, comment) =>
                  feedbackMutation.mutate({ eventId: e.id, rating, comment })
                }
              />
            ))}
          </div>
        </div>

        {pendingRegisterEvent && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="w-full max-w-lg rounded-3xl bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                <div>
                  <div className="text-sm font-semibold text-slate-900">Xác nhận đăng ký</div>
                  <div className="mt-0.5 text-xs text-slate-500">{pendingRegisterEvent.title}</div>
                </div>
                <button type="button" className="lb-btn-outline" onClick={() => setPendingRegisterEvent(null)}>
                  Đóng
                </button>
              </div>

              <div className="p-5">
                <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                  <div>
                    <div className="text-xs font-semibold text-slate-700">Thông tin người tham gia</div>
                    <div className="mt-1 grid gap-1 text-sm">
                      <div>
                        Tên: <span className="font-semibold">{user?.fullName || '—'}</span>
                      </div>
                      <div>
                        SĐT: <span className="font-semibold">{user?.phone || '—'}</span>
                      </div>
                      <div>
                        MSSV: <span className="font-semibold">{user?.studentId || '—'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="h-px bg-slate-200" />

                  <div>
                    <div className="text-xs font-semibold text-slate-700">Thông tin sự kiện</div>
                    <div className="mt-1 grid gap-1 text-sm">
                      <div>
                        Tên: <span className="font-semibold">{pendingRegisterEvent.title}</span>
                      </div>
                      <div>
                        Thời gian:{' '}
                        <span className="font-semibold">
                          {formatDateTime(pendingRegisterEvent.startAt)} → {formatDateTime(pendingRegisterEvent.endAt)}
                        </span>
                      </div>
                      <div>
                        Nơi diễn ra: <span className="font-semibold">{pendingRegisterEvent.location || '—'}</span>
                      </div>
                      <div>
                        Loại: <span className="font-semibold">{pendingRegisterEvent.isPaid ? `Có phí • ${formatMoney(pendingRegisterEvent.price)}` : 'Miễn phí'}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {registerMutation.isError && (
                  <div className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    {((registerMutation.error as any)?.response?.data?.message as string) || 'Đăng ký thất bại.'}
                  </div>
                )}

                <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-end">
                  <button type="button" className="lb-btn-outline" onClick={() => setPendingRegisterEvent(null)} disabled={registerMutation.isPending}>
                    Hủy
                  </button>
                  <button
                    type="button"
                    className="lb-btn lb-btn-primary disabled:opacity-50"
                    disabled={registerMutation.isPending}
                    onClick={() => registerMutation.mutate(pendingRegisterEvent.id)}
                  >
                    {registerMutation.isPending ? 'Đang đăng ký...' : 'Xác nhận'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {pendingPayEvent && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="w-full max-w-lg rounded-3xl bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                <div>
                  <div className="text-sm font-semibold text-slate-900">Xác nhận thanh toán</div>
                  <div className="mt-0.5 text-xs text-slate-500">{pendingPayEvent.title}</div>
                </div>
                <button type="button" className="lb-btn-outline" onClick={() => setPendingPayEvent(null)}>
                  Đóng
                </button>
              </div>

              <div className="p-5">
                <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                  <div>
                    <div className="text-xs font-semibold text-slate-700">Thông tin người tham gia</div>
                    <div className="mt-1 grid gap-1 text-sm">
                      <div>
                        Tên: <span className="font-semibold">{user?.fullName || '—'}</span>
                      </div>
                      <div>
                        SĐT: <span className="font-semibold">{user?.phone || '—'}</span>
                      </div>
                      <div>
                        MSSV: <span className="font-semibold">{user?.studentId || '—'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="h-px bg-slate-200" />

                  <div>
                    <div className="text-xs font-semibold text-slate-700">Thông tin sự kiện</div>
                    <div className="mt-1 grid gap-1 text-sm">
                      <div>
                        Tên: <span className="font-semibold">{pendingPayEvent.title}</span>
                      </div>
                      <div>
                        Thời gian:{' '}
                        <span className="font-semibold">
                          {formatDateTime(pendingPayEvent.startAt)} → {formatDateTime(pendingPayEvent.endAt)}
                        </span>
                      </div>
                      <div>
                        Nơi diễn ra: <span className="font-semibold">{pendingPayEvent.location || '—'}</span>
                      </div>
                      <div>
                        Số tiền: <span className="font-semibold">{formatMoney(pendingPayEvent.price)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {payMutation.isError && (
                  <div className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    {((payMutation.error as any)?.response?.data?.message as string) || 'Tạo thanh toán thất bại.'}
                  </div>
                )}

                <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-end">
                  <button type="button" className="lb-btn-outline" onClick={() => setPendingPayEvent(null)} disabled={payMutation.isPending}>
                    Hủy
                  </button>
                  <button
                    type="button"
                    className="lb-btn lb-btn-primary disabled:opacity-50"
                    disabled={payMutation.isPending}
                    onClick={() => payMutation.mutate(pendingPayEvent.id)}
                  >
                    {payMutation.isPending ? 'Đang tạo QR...' : 'Xác nhận'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activePayment &&
          activePayment.payment.status === 'PENDING' &&
          (!!activePayment.payment.qrCode || !!activePayment.payment.checkoutUrl) && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="w-full max-w-lg rounded-3xl bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                <div>
                  <div className="text-sm font-semibold text-slate-900">Thanh toán PayOS</div>
                  <div className="mt-0.5 text-xs text-slate-500">Quét QR để hoàn tất</div>
                </div>
                <button type="button" className="lb-btn-outline" onClick={() => setActivePayment(null)}>
                  Đóng
                </button>
              </div>

              <div className="p-5">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="text-xs font-semibold text-slate-700">QR thanh toán</div>
                  <div className="mt-2 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
                    {!!activePayment.payment.qrCode && (
                      <div className="rounded-lg bg-white p-2">
                        <QRCodeCanvas value={activePayment.payment.qrCode} size={180} includeMargin />
                      </div>
                    )}
                    <div className="text-xs text-slate-600">
                      {activePayment.payment.checkoutUrl && (
                        <a
                          className="underline"
                          href={activePayment.payment.checkoutUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Mở trang thanh toán
                        </a>
                      )}
                      <div className="mt-2">Sau khi thanh toán thành công, trạng thái sẽ tự cập nhật.</div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    className="lb-btn-outline"
                    onClick={() => qc.invalidateQueries({ queryKey: ['student', 'club-events', clubId] })}
                  >
                    Tôi đã thanh toán
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="lb-card p-5">
          <div className="text-sm font-semibold text-slate-900">Báo cáo</div>
          <div className="mt-1 text-sm text-slate-600">Tạo báo cáo trong câu lạc bộ</div>

          <div className="mt-4 grid gap-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1.5">
                <label className="lb-label">Chọn thành viên bị báo cáo</label>
                <select
                  className="lb-input"
                  value={reportedUserId}
                  onChange={(e) => {
                    setReportOk(false)
                    setReportedUserId(e.target.value)
                  }}
                  disabled={membersQuery.isLoading || membersQuery.isError}
                >
                  <option value="">-- Chọn --</option>
                  {clubMembersExceptMe.map((m) => (
                    <option key={m.id} value={m.id}>
                      {(m.fullName || m.email) + (m.studentId ? ` • ${m.studentId}` : '')}
                    </option>
                  ))}
                </select>
                {membersQuery.isLoading && <div className="text-xs text-slate-500">Đang tải danh sách...</div>}
                {membersQuery.isError && <div className="text-xs text-red-600">Không tải được danh sách thành viên.</div>}
              </div>

              <div className="space-y-1.5">
                <label className="lb-label">Ảnh minh chứng (tối đa 5)</label>
                <input
                  className="lb-input"
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => {
                    setReportOk(false)
                    const files = Array.from(e.target.files || []).slice(0, 5)
                    if (files.length === 0) {
                      setReportImages([])
                      return
                    }

                    Promise.all(
                      files.map(
                        (f) =>
                          new Promise<string>((resolve, reject) => {
                            const reader = new FileReader()
                            reader.onload = () => resolve(String(reader.result || ''))
                            reader.onerror = () => reject(new Error('read_failed'))
                            reader.readAsDataURL(f)
                          })
                      )
                    )
                      .then((arr) => setReportImages(arr.filter(Boolean).slice(0, 5)))
                      .catch(() => setReportImages([]))
                  }}
                />
                {!!reportImages.length && (
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {reportImages.map((src) => (
                      <a key={src} href={src} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-xl border border-slate-200 bg-white">
                        <img src={src} alt="proof" className="h-20 w-full object-cover" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="lb-label">Nội dung báo cáo</label>
              <textarea
                className="lb-input min-h-[110px]"
                placeholder="Mô tả hành vi / lý do bạn báo cáo..."
                value={reportText}
                onChange={(e) => {
                  setReportOk(false)
                  setReportText(e.target.value)
                }}
              />
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <button
                type="button"
                className="lb-btn lb-btn-primary disabled:opacity-50"
                disabled={
                  submitReportMutation.isPending ||
                  !reportedUserId ||
                  reportText.trim().length === 0
                }
                onClick={() => submitReportMutation.mutate()}
              >
                {submitReportMutation.isPending ? 'Đang gửi...' : 'Gửi báo cáo'}
              </button>
              <button
                type="button"
                className="lb-btn-outline"
                onClick={() => {
                  setReportOk(false)
                  setReportText('')
                  setReportImages([])
                  setReportedUserId('')
                }}
              >
                Xóa
              </button>
            </div>

            {reportOk && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
                Đã gửi báo cáo tới Leader.
              </div>
            )}
            {submitReportMutation.isError && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                Gửi báo cáo thất bại.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function EventCard({
  item,
  now,
  busy,
  onRegister,
  onPay,
  onSubmitFeedback,
}: {
  item: StudentEventItem
  now: Date
  busy: boolean
  onRegister: () => void
  onPay: () => void
  onSubmitFeedback: (rating: number, comment: string) => void
}) {
  const end = new Date(item.endAt)
  const isEnded = now > end
  const isPaidAndNotPaid = item.isPaid && item.price > 0 && item.my?.payment?.status !== 'PAID'
  const paymentActive = !!item.paymentActive
  const paymentDeadlineAt = item.paymentDeadlineAt
  const isCanceledByDeadline = item.my?.status === 'CANCELED' && item.my?.cancelReason === 'PAYMENT_DEADLINE_MISSED'

  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold text-slate-900">{item.title}</div>
          <div className="mt-1 line-clamp-2 text-xs text-slate-600">{item.description}</div>
          <div className="mt-2 text-xs text-slate-500">
            {formatDate(item.startAt)} → {formatDate(item.endAt)}
          </div>
        </div>

        <div className="shrink-0 text-right">
          {item.isPaid ? (
            <div className="text-xs font-semibold text-amber-700">Có phí • {formatMoney(item.price)}</div>
          ) : (
            <div className="text-xs font-semibold text-emerald-700">Miễn phí</div>
          )}
          <div className="mt-1">
            <span
              className={
                'inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ' +
                myEventStatusBadgeClass(
                  item.my ? item.my.status : 'NOT_REGISTERED',
                  item.my?.attendanceStatus || null,
                  item.isPaid,
                  item.my?.payment?.status || null
                )
              }
            >
              {formatMyEventStatus(
                item.my ? item.my.status : 'NOT_REGISTERED',
                item.my?.attendanceStatus || null,
                item.isPaid,
                item.my?.payment?.status || null
              )}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {!item.my && (
          <button className="lb-btn lb-btn-primary" disabled={busy} type="button" onClick={onRegister}>
            Đăng ký
          </button>
        )}

        {!!item.my && item.isPaid && paymentActive && (!item.my.payment || item.my.payment.status !== 'PAID') && (
          <button className="lb-btn lb-btn-primary" disabled={busy} type="button" onClick={onPay}>
            {item.my.payment?.status === 'PENDING' ? 'Lấy lại QR' : 'Thanh toán'}
          </button>
        )}
      </div>

      {!!item.my && item.isPaid && !paymentActive && !item.my.payment && (
        <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
          Đã đăng ký. Leader sẽ mở thanh toán khi đủ người tham gia.
        </div>
      )}

      {!!item.my && item.isPaid && paymentActive && paymentDeadlineAt && isPaidAndNotPaid && (
        <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
          Hạn thanh toán: {formatDateTime(paymentDeadlineAt)}
        </div>
      )}

      {isCanceledByDeadline && (
        <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
          Đăng ký đã bị tự hủy do bạn không thanh toán trước hạn.
        </div>
      )}

      {!!item.my?.payment?.qrCode && item.my.payment.status === 'PENDING' && (
        <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
          <div className="text-xs font-semibold text-slate-700">Quét QR để thanh toán</div>
          <div className="mt-2 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
            <div className="rounded-lg bg-white p-2">
              <QRCodeCanvas value={item.my.payment.qrCode} size={160} includeMargin />
            </div>
            <div className="text-xs text-slate-600">
              Sau khi thanh toán thành công, trạng thái sẽ tự cập nhật.
            </div>
          </div>
        </div>
      )}

      {!!item.my && isEnded && !item.my.feedback && !isPaidAndNotPaid && (
        <div className="mt-3 grid gap-2">
          <div className="text-xs font-semibold text-slate-700">Đánh giá</div>
          <div className="grid grid-cols-[140px_1fr] gap-2">
            <select className="lb-input" value={rating} onChange={(e) => setRating(Number(e.target.value))}>
              <option value={5}>5 - Rất tốt</option>
              <option value={4}>4 - Tốt</option>
              <option value={3}>3 - Bình thường</option>
              <option value={2}>2 - Tệ</option>
              <option value={1}>1 - Rất tệ</option>
            </select>
            <input
              className="lb-input"
              placeholder="Góp ý (tuỳ chọn)"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
          </div>
          <button
            className="lb-btn lb-btn-primary"
            disabled={busy}
            type="button"
            onClick={() => onSubmitFeedback(rating, comment)}
          >
            Gửi đánh giá
          </button>
        </div>
      )}

      {!!item.my && isEnded && !item.my.feedback && isPaidAndNotPaid && (
        <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
          Bạn cần thanh toán thành công trước khi đánh giá sự kiện.
        </div>
      )}

      {!!item.my?.feedback && (
        <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
          Đã gửi đánh giá: {item.my.feedback.rating}/5
        </div>
      )}
    </div>
  )
}

function formatDate(v: string) {
  const d = new Date(v)
  return new Intl.DateTimeFormat('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    hourCycle: 'h23',
  }).format(d)
}

function formatDateTime(v: string) {
  try {
    const d = new Date(v)
    return d.toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short', hour12: false })
  } catch {
    return v
  }
}

function formatMoney(v: number) {
  return new Intl.NumberFormat('vi-VN').format(v) + ' ₫'
}

function formatMyEventStatus(
  status: string,
  attendanceStatus: 'PRESENT' | 'ABSENT' | null,
  isPaid: boolean,
  paymentStatus: string | null
) {
  if (status === 'NOT_REGISTERED') return 'Chưa đăng ký'
  if (status === 'REGISTERED') {
    if (isPaid) {
      return paymentStatus === 'PAID' ? 'Đã đăng ký' : 'Chờ thanh toán'
    }
    return 'Đã đăng ký'
  }
  if (status === 'CHECKED_IN') {
    if (attendanceStatus === 'PRESENT') return 'Present'
    if (attendanceStatus === 'ABSENT') return 'Absent'
    return 'Chưa điểm danh'
  }
  if (status === 'CANCELED') return 'Đã hủy'
  return status
}

function myEventStatusBadgeClass(
  status: string,
  attendanceStatus: 'PRESENT' | 'ABSENT' | null,
  isPaid: boolean,
  paymentStatus: string | null
) {
  if (status === 'NOT_REGISTERED') return 'bg-slate-100 text-slate-700'
  if (status === 'REGISTERED') {
    if (isPaid && paymentStatus !== 'PAID') return 'bg-amber-50 text-amber-700'
    return 'bg-emerald-50 text-emerald-700'
  }
  if (status === 'CHECKED_IN') {
    if (attendanceStatus === 'PRESENT') return 'bg-emerald-50 text-emerald-700'
    if (attendanceStatus === 'ABSENT') return 'bg-rose-50 text-rose-700'
    return 'bg-slate-100 text-slate-700'
  }
  if (status === 'CANCELED') return 'bg-rose-50 text-rose-700'
  return 'bg-slate-100 text-slate-700'
}
