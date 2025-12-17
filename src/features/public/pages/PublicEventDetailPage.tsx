import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { apiPublicGetEventDetail } from '../../../api/public'

export function PublicEventDetailPage() {
  const navigate = useNavigate()
  const { eventId } = useParams()

  const query = useQuery({
    queryKey: ['public', 'event', eventId],
    queryFn: async () => {
      if (!eventId) throw new Error('Missing eventId')
      return apiPublicGetEventDetail(eventId)
    },
    enabled: !!eventId,
  })

  const event = useMemo(() => query.data?.event ?? null, [query.data])

  if (!eventId) {
    return (
      <div className="lb-shell">
        <div className="lb-container py-10">
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">Thiếu mã sự kiện.</div>
        </div>
      </div>
    )
  }

  if (query.isLoading) {
    return (
      <div className="lb-shell">
        <div className="lb-container py-10">
          <div className="lb-card-muted p-6 text-sm text-slate-600">Đang tải...</div>
        </div>
      </div>
    )
  }

  if (query.isError || !event) {
    return (
      <div className="lb-shell">
        <div className="lb-container py-10">
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">Không tìm thấy sự kiện.</div>
          <button className="mt-4 lb-btn" type="button" onClick={() => navigate('/events')}>
            Quay lại danh sách sự kiện
          </button>
        </div>
      </div>
    )
  }

  const start = new Date(event.startAt)
  const end = new Date(event.endAt)
  const whenStart = isNaN(start.getTime()) ? '—' : start.toLocaleString('vi-VN', { hour12: false })
  const whenEnd = isNaN(end.getTime()) ? '—' : end.toLocaleString('vi-VN', { hour12: false })

  const clubNameRaw = event.club?.name || ''
  const clubName = clubNameRaw.replace(/^\s*CLB\s*:\s*/i, '').trim()

  const attendanceLabel = (() => {
    if (!event.my) return 'Chưa tham gia'
    if (event.my.attendanceStatus === 'PRESENT') return 'Present'
    if (event.my.attendanceStatus === 'ABSENT') return 'Absent'
    return 'Chưa điểm danh'
  })()

  return (
    <div className="lb-shell">
      <div className="lb-container py-10">
        <div className="lb-card p-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div className="min-w-0">
              <div className="text-xs font-semibold text-orange-600">Sự kiện</div>
              <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">{event.title}</h1>
              <div className="mt-2 text-sm text-slate-600">
                {clubName ? `CLB: ${clubName}` : '—'}
              </div>

              <div className="mt-4">
                <div className="text-sm font-semibold text-slate-900">Mô tả</div>
                <div className="mt-2 whitespace-pre-wrap text-sm text-slate-700">{event.description || '—'}</div>
              </div>
            </div>

            <div className="shrink-0 rounded-2xl border border-slate-200 bg-white p-4">
              <div className="text-sm font-semibold text-slate-900">Thông tin</div>
              <div className="mt-2 text-sm text-slate-700">Bắt đầu: {whenStart}</div>
              <div className="mt-1 text-sm text-slate-700">Kết thúc: {whenEnd}</div>
              <div className="mt-1 text-sm text-slate-700">Địa điểm: {event.location || '—'}</div>
              <div className="mt-1 text-sm text-slate-700">
                Loại: {event.isPaid ? `Có phí • ${Number(event.price || 0).toLocaleString('vi-VN')}đ` : 'Miễn phí'}
              </div>
              {/* <div className="mt-1 text-sm text-slate-700">Điểm danh: {attendanceLabel}</div> */}
              <button className="mt-3 w-full lb-btn-outline" type="button" onClick={() => navigate('/events')}>
                Quay lại
              </button>
            </div>
          </div>

          <div className="mt-6" />
        </div>
      </div>
    </div>
  )
}
