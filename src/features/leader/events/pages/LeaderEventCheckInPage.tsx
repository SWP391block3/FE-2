import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router-dom'
import {
  apiLeaderEventRegistrations,
  apiLeaderMarkAttendance,
  type LeaderEventRegistrationDto,
} from '../../../../api/leader'

export function LeaderEventCheckInPage() {
  const { eventId } = useParams()
  const navigate = useNavigate()
  const qc = useQueryClient()

  const [q, setQ] = useState('')
  const [filter, setFilter] = useState<'ALL' | 'PRESENT' | 'ABSENT' | 'NONE'>('ALL')
  const [ratingFilter, setRatingFilter] = useState<'ALL' | 'NO_FEEDBACK' | 1 | 2 | 3 | 4 | 5>('ALL')
  const [selected, setSelected] = useState<LeaderEventRegistrationDto | null>(null)

  const query = useQuery({
    queryKey: ['leader', 'event-registrations', eventId],
    queryFn: async () => {
      if (!eventId) throw new Error('Missing eventId')
      return apiLeaderEventRegistrations(eventId)
    },
    enabled: !!eventId,
  })

  const markMutation = useMutation({
    mutationFn: async (params: { registrationId: string; attendanceStatus: 'PRESENT' | 'ABSENT' | null }) => {
      if (!eventId) throw new Error('Missing eventId')
      return apiLeaderMarkAttendance(eventId, params.registrationId, params.attendanceStatus)
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['leader', 'event-registrations', eventId] })
    },
  })

  const items: LeaderEventRegistrationDto[] = query.data?.items ?? []
  const event = query.data?.event

  const canMarkAttendance = useMemo(() => {
    if (!event?.endAt) return false
    const end = new Date(event.endAt).getTime()
    if (!Number.isFinite(end)) return false
    return Date.now() >= end
  }, [event?.endAt])

  const filtered = useMemo(() => {
    const qq = q.trim().toLowerCase()
    return items
      .filter((it: LeaderEventRegistrationDto) => {
        if (filter === 'PRESENT') return it.attendanceStatus === 'PRESENT'
        if (filter === 'ABSENT') return it.attendanceStatus === 'ABSENT'
        if (filter === 'NONE') return !it.attendanceStatus
        return true
      })
      .filter((it: LeaderEventRegistrationDto) => {
        if (ratingFilter === 'ALL') return true
        if (ratingFilter === 'NO_FEEDBACK') return !it.feedback
        return it.feedback?.rating === ratingFilter
      })
      .filter((it: LeaderEventRegistrationDto) => {
        if (!qq) return true
        const name = (it.user?.fullName || '').toLowerCase()
        const email = (it.user?.email || '').toLowerCase()
        const sid = (it.user?.studentId || '').toLowerCase()
        const phone = (it.user?.phone || it.registrationForm?.phone || '').toLowerCase()
        return name.includes(qq) || email.includes(qq) || sid.includes(qq) || phone.includes(qq)
      })
  }, [filter, items, q, ratingFilter])

  const counts = useMemo(() => {
    let present = 0
    let absent = 0
    let none = 0
    for (const it of items) {
      if (it.attendanceStatus === 'PRESENT') present++
      else if (it.attendanceStatus === 'ABSENT') absent++
      else none++
    }
    return { total: items.length, present, absent, none }
  }, [items])

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-600">
            Điểm danh
          </div>
          <div className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900">
            {event ? `Điểm danh • ${event.title}` : 'Điểm danh sự kiện'}
          </div>
          <div className="mt-1 text-sm text-slate-600">
            {event ? `${formatDateTime(event.startAt)} → ${formatDateTime(event.endAt)}` : 'Danh sách người tham gia và trạng thái'}
          </div>
        </div>

        <div className="flex w-full flex-col gap-2 sm:w-[420px]">
          <input
            className="lb-input rounded-full"
            placeholder="Tìm theo tên / email / MSSV / SĐT..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <div className="flex flex-wrap gap-2">
            <FilterPill label={`Tất cả (${counts.total})`} active={filter === 'ALL'} onClick={() => setFilter('ALL')} />
            <FilterPill label={`Present (${counts.present})`} active={filter === 'PRESENT'} onClick={() => setFilter('PRESENT')} />
            <FilterPill label={`Absent (${counts.absent})`} active={filter === 'ABSENT'} onClick={() => setFilter('ABSENT')} />
            <FilterPill label={`Chưa tick (${counts.none})`} active={filter === 'NONE'} onClick={() => setFilter('NONE')} />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-600">Đánh giá:</span>
            <select
              className="lb-input rounded-full py-1.5 text-xs"
              value={String(ratingFilter)}
              onChange={(e) => {
                const v = e.target.value
                if (v === 'ALL') setRatingFilter('ALL')
                else if (v === 'NO_FEEDBACK') setRatingFilter('NO_FEEDBACK')
                else setRatingFilter(Number(v) as 1 | 2 | 3 | 4 | 5)
              }}
            >
              <option value="ALL">Tất cả</option>
              <option value="NO_FEEDBACK">Chưa đánh giá</option>
              <option value="5">5 sao</option>
              <option value="4">4 sao</option>
              <option value="3">3 sao</option>
              <option value="2">2 sao</option>
              <option value="1">1 sao</option>
            </select>
          </div>
        </div>
      </div>

      <div className="lb-card p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="text-base font-semibold text-slate-900">Danh sách tham gia</div>
            <div className="mt-1 text-sm text-slate-600">Tick theo thực tế ngoài đời: present/absent</div>
          </div>
          <div className="flex gap-2">
            <button type="button" className="lb-btn-outline" onClick={() => navigate('/leader/dashboard')}>
              Về dashboard
            </button>
            <button
              type="button"
              className="lb-btn lb-btn-primary"
              disabled={markMutation.isPending}
              onClick={() => qc.invalidateQueries({ queryKey: ['leader', 'event-registrations', eventId] })}
            >
              Làm mới
            </button>
          </div>
        </div>

        <div className="mt-4">
          {query.isLoading && <div className="lb-card-muted p-4 text-sm text-slate-600">Đang tải...</div>}
          {query.isError && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">Không tải được danh sách.</div>
          )}

          {!query.isLoading && !query.isError && !canMarkAttendance && (
            <div className="mb-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
              Chỉ được điểm danh sau khi sự kiện kết thúc.
            </div>
          )}

          {!query.isLoading && !query.isError && filtered.length === 0 && (
            <div className="lb-card-muted p-4 text-sm text-slate-600">Không có dữ liệu phù hợp.</div>
          )}

          {!query.isLoading && !query.isError && filtered.length > 0 && (
            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
              <table className="min-w-[980px] w-full text-sm">
                <thead className="bg-slate-50 text-left text-xs font-semibold text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Thành viên</th>
                    <th className="px-4 py-3">MSSV</th>
                    <th className="px-4 py-3">SĐT</th>
                    <th className="px-4 py-3">Đánh giá</th>
                    <th className="px-4 py-3">Trạng thái</th>
                    <th className="px-4 py-3 text-right">Hành động</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((it: LeaderEventRegistrationDto) => (
                    <Row
                      key={it.id}
                      item={it}
                      isPaid={!!event?.isPaid}
                      busy={markMutation.isPending || !canMarkAttendance}
                      onMark={(attendanceStatus) => markMutation.mutate({ registrationId: it.id, attendanceStatus })}
                      onOpen={() => setSelected(it)}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {!!selected && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <button
              type="button"
              className="absolute inset-0 bg-black/40"
              onClick={() => setSelected(null)}
              aria-label="Close"
            />
            <div className="relative w-full max-w-xl rounded-2xl bg-white p-5 shadow-xl">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-base font-extrabold tracking-tight text-slate-900">Chi tiết đăng ký</div>
                  <div className="mt-1 text-xs text-slate-500">Thông tin snapshot tại thời điểm đăng ký</div>
                </div>
                <button type="button" className="lb-btn-outline" onClick={() => setSelected(null)}>
                  Đóng
                </button>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 text-sm">
                <div className="rounded-xl border border-slate-200 p-3">
                  <div className="text-xs font-semibold text-slate-600">Người đăng ký</div>
                  <div className="mt-2 grid grid-cols-1 gap-2">
                    <div>
                      <div className="text-xs text-slate-500">Họ tên</div>
                      <div className="font-semibold text-slate-900">
                        {selected.registrationForm?.fullName || selected.user?.fullName || '—'}
                      </div>
                    </div>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <div>
                        <div className="text-xs text-slate-500">Email</div>
                        <div className="text-slate-700">{selected.user?.email || '—'}</div>
                      </div>
                      <div>
                        <div className="text-xs text-slate-500">Trạng thái đăng ký</div>
                        <div className="text-slate-700">{selected.status}</div>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <div>
                        <div className="text-xs text-slate-500">MSSV</div>
                        <div className="text-slate-700">
                          {selected.registrationForm?.studentId || selected.user?.studentId || '—'}
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-slate-500">SĐT</div>
                        <div className="text-slate-700">
                          {selected.registrationForm?.phone || selected.user?.phone || '—'}
                        </div>
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-500">Thời gian đăng ký</div>
                      <div className="text-slate-700">
                        {selected.registrationForm?.submittedAt ? formatDateTime(selected.registrationForm.submittedAt) : '—'}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 p-3">
                  <div className="text-xs font-semibold text-slate-600">Thanh toán / Điểm danh / Đánh giá</div>
                  <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <div>
                      <div className="text-xs text-slate-500">Thanh toán</div>
                      <div className="text-slate-700">
                        {event?.isPaid ? selected.payment?.status || 'UNPAID' : 'FREE'}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-500">Điểm danh</div>
                      <div className="text-slate-700">{selected.attendanceStatus || 'NONE'}</div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-500">Đánh giá</div>
                      <div className="text-slate-700">{selected.feedback ? `${selected.feedback.rating}/5` : '—'}</div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-500">Nội dung</div>
                      <div className="text-slate-700">{selected.feedback?.comment || '—'}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function Row({
  item,
  isPaid,
  busy,
  onMark,
  onOpen,
}: {
  item: LeaderEventRegistrationDto
  isPaid: boolean
  busy: boolean
  onMark: (attendanceStatus: 'PRESENT' | 'ABSENT' | null) => void
  onOpen: () => void
}) {
  const name = item.user?.fullName || item.user?.email || '—'
  const phone = item.user?.phone || item.registrationForm?.phone || '—'
  const paidBadge = isPaid
    ? item.payment?.status === 'PAID'
      ? 'PAID'
      : item.payment?.status || 'UNPAID'
    : 'FREE'

  const att = item.attendanceStatus || 'NONE'

  return (
    <tr className="hover:bg-slate-50 cursor-pointer" onClick={onOpen}>
      <td className="px-4 py-3">
        <div className="font-semibold text-slate-900">{name}</div>
        <div className="text-xs text-slate-500">{item.user?.email || '—'}</div>
      </td>
      <td className="px-4 py-3 text-slate-700">{item.user?.studentId || item.registrationForm?.studentId || '—'}</td>
      <td className="px-4 py-3 text-slate-700">{phone}</td>
      <td className="px-4 py-3">
        {item.feedback ? (
          <div className="min-w-[220px]">
            <div className="text-xs font-semibold text-slate-700">{item.feedback.rating}/5</div>
            <div className="mt-1 line-clamp-2 text-xs text-slate-500">{item.feedback.comment || '—'}</div>
          </div>
        ) : (
          <span className="text-xs text-slate-500">—</span>
        )}
      </td>
      <td className="px-4 py-3">
        <span
          className={
            paidBadge === 'PAID'
              ? 'rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700'
              : paidBadge === 'FREE'
                ? 'rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700'
                : 'rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700'
          }
        >
          {paidBadge}
        </span>
      </td>
      <td className="px-4 py-3">
        <span
          className={
            att === 'PRESENT'
              ? 'rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700'
              : att === 'ABSENT'
                ? 'rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700'
                : 'rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700'
          }
        >
          {att === 'NONE' ? 'Chưa tick' : att}
        </span>
      </td>
      <td className="px-4 py-3">
        <div className="flex justify-end gap-2">
          <button
            type="button"
            className={att === 'PRESENT' ? 'lb-btn lb-btn-primary' : 'lb-btn-outline'}
            disabled={busy}
            onClick={(e) => {
              e.stopPropagation()
              onMark('PRESENT')
            }}
          >
            Present
          </button>
          <button
            type="button"
            className={att === 'ABSENT' ? 'lb-btn lb-btn-primary' : 'lb-btn-outline'}
            disabled={busy}
            onClick={(e) => {
              e.stopPropagation()
              onMark('ABSENT')
            }}
          >
            Absent
          </button>
          <button
            type="button"
            className="lb-btn-outline"
            disabled={busy}
            onClick={(e) => {
              e.stopPropagation()
              onMark(null)
            }}
          >
            Clear
          </button>
        </div>
      </td>
    </tr>
  )
}

function FilterPill({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        active
          ? 'rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white'
          : 'rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-700 border border-slate-200'
      }
    >
      {label}
    </button>
  )
}

function formatDateTime(iso: string) {
  try {
    const d = new Date(iso)
    return d.toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short', hour12: false })
  } catch {
    return iso
  }
}
