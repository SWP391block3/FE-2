import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import {
  apiLeaderDeleteEvent,
  apiLeaderActivateEventPayment,
  apiLeaderListEvents,
  apiLeaderUpdateEvent,
  type LeaderEventDto,
} from '../../../../api/leader'

export function LeaderEventsPage() {
  const navigate = useNavigate()
  const qc = useQueryClient()

  const [q, setQ] = useState('')
  const [tab, setTab] = useState<'UPCOMING' | 'PAST' | 'ALL'>('UPCOMING')

  const [editing, setEditing] = useState<LeaderEventDto | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [editDescription, setEditDescription] = useState('')
  const [editLocation, setEditLocation] = useState('')
  const [editStartAt, setEditStartAt] = useState('')
  const [editEndAt, setEditEndAt] = useState('')
  const [editIsPaid, setEditIsPaid] = useState(false)
  const [editPriceInput, setEditPriceInput] = useState('')
  const [editMinParticipantsInput, setEditMinParticipantsInput] = useState('')

  const editPriceDigits = (editPriceInput || '').replace(/\D/g, '')
  const editNormalizedPriceDigits = editPriceDigits.replace(/^0+(\d)/, '$1')
  const editPrice = editNormalizedPriceDigits ? Number(editNormalizedPriceDigits) : 0
  const isEditPriceValid = !editIsPaid || (Number.isFinite(editPrice) && Number.isInteger(editPrice) && editPrice >= 0)

  const editMinDigits = (editMinParticipantsInput || '').replace(/\D/g, '')
  const editNormalizedMinDigits = editMinDigits.replace(/^0+(\d)/, '$1')
  const editMinParticipants = editNormalizedMinDigits ? Number(editNormalizedMinDigits) : 0

  const query = useQuery({
    queryKey: ['leader', 'events'],
    queryFn: apiLeaderListEvents,
  })

  const items = useMemo(() => query.data?.items ?? [], [query.data])

  const filtered = useMemo(() => {
    const qq = q.trim().toLowerCase()
    const now = Date.now()

    return items
      .filter((e) => {
        if (tab === 'ALL') return true
        const endT = new Date(e.endAt).getTime()
        if (!Number.isFinite(endT)) return true
        if (tab === 'UPCOMING') return endT >= now
        return endT < now
      })
      .filter((e) => {
        if (!qq) return true
        const title = (e.title || '').toLowerCase()
        const desc = (e.description || '').toLowerCase()
        const loc = (e.location || '').toLowerCase()
        return title.includes(qq) || desc.includes(qq) || loc.includes(qq)
      })
      .sort((a, b) => new Date(b.startAt).getTime() - new Date(a.startAt).getTime())
  }, [items, q, tab])

  const deleteMutation = useMutation({
    mutationFn: async (eventId: string) => apiLeaderDeleteEvent(eventId),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['leader', 'events'] })
      await qc.invalidateQueries({ queryKey: ['leader', 'dashboard'] })
    },
  })

  const activatePaymentMutation = useMutation({
    mutationFn: async (eventId: string) => apiLeaderActivateEventPayment(eventId),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['leader', 'events'] })
      await qc.invalidateQueries({ queryKey: ['leader', 'dashboard'] })
    },
  })

  const updateMutation = useMutation({
    mutationFn: async () => {
      if (!editing) throw new Error('Missing event')
      return apiLeaderUpdateEvent(editing.id, {
        title: editTitle.trim(),
        description: editDescription.trim() || undefined,
        location: editLocation.trim() || undefined,
        startAt: editStartAt,
        endAt: editEndAt,
        isPaid: editIsPaid,
        price: editIsPaid ? editPrice : 0,
        minParticipants: editIsPaid ? editMinParticipants : 0,
      })
    },
    onSuccess: async () => {
      setEditing(null)
      await qc.invalidateQueries({ queryKey: ['leader', 'events'] })
      await qc.invalidateQueries({ queryKey: ['leader', 'dashboard'] })
    },
  })

  const counts = useMemo(() => {
    const now = Date.now()
    let upcoming = 0
    let past = 0
    for (const e of items) {
      const endT = new Date(e.endAt).getTime()
      if (!Number.isFinite(endT)) continue
      if (endT >= now) upcoming++
      else past++
    }
    return { all: items.length, upcoming, past }
  }, [items])

  const canSave =
    editTitle.trim().length > 0 &&
    editStartAt.length > 0 &&
    editEndAt.length > 0 &&
    isEditPriceValid

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-600">Sự kiện</div>
          <div className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900">Quản lý sự kiện</div>
          <div className="mt-1 text-sm text-slate-600">Tạo • Sửa • Xóa • Check-in</div>
        </div>

        <div className="flex w-full flex-col gap-2 sm:w-[520px]">
          <div className="flex gap-2">
            <input
              className="lb-input rounded-full"
              placeholder="Tìm theo tên / mô tả / địa điểm..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            <button type="button" className="lb-btn lb-btn-primary" onClick={() => navigate('/leader/events/create')}>
              Tạo mới
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            <TabPill label={`Sắp tới (${counts.upcoming})`} active={tab === 'UPCOMING'} onClick={() => setTab('UPCOMING')} />
            <TabPill label={`Đã kết thúc (${counts.past})`} active={tab === 'PAST'} onClick={() => setTab('PAST')} />
            <TabPill label={`Tất cả (${counts.all})`} active={tab === 'ALL'} onClick={() => setTab('ALL')} />
          </div>
        </div>
      </div>

      <div className="lb-card p-6">
        {query.isLoading && <div className="lb-card-muted p-4 text-sm text-slate-600">Đang tải...</div>}
        {query.isError && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">Không tải được danh sách sự kiện.</div>
        )}

        {!query.isLoading && !query.isError && filtered.length === 0 && (
          <div className="lb-card-muted p-4 text-sm text-slate-600">Chưa có sự kiện phù hợp.</div>
        )}

        {!query.isLoading && !query.isError && filtered.length > 0 && (
          <div className="grid gap-3">
            {filtered.map((e) => (
              <EventRow
                key={e.id}
                item={e}
                busy={deleteMutation.isPending || updateMutation.isPending || activatePaymentMutation.isPending}
                onCheckIn={() => navigate(`/leader/events/${e.id}/checkin`)}
                onEdit={() => {
                  setEditing(e)
                  setEditTitle(e.title || '')
                  setEditDescription(e.description || '')
                  setEditLocation(e.location || '')
                  setEditStartAt(toDateTimeLocalValue(e.startAt))
                  setEditEndAt(toDateTimeLocalValue(e.endAt))
                  setEditIsPaid(!!e.isPaid)
                  setEditPriceInput(String((Number(e.price || 0) || 0) > 0 ? Number(e.price || 0) : ''))
                  setEditMinParticipantsInput(String((Number(e.minParticipants || 0) || 0) > 0 ? Number(e.minParticipants || 0) : ''))
                }}
                onActivatePayment={() => activatePaymentMutation.mutate(e.id)}
                onDelete={() => {
                  const ok = window.confirm(`Xóa sự kiện "${e.title}"?`)
                  if (!ok) return
                  deleteMutation.mutate(e.id)
                }}
              />
            ))}
          </div>
        )}

        {deleteMutation.isError && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">Xóa sự kiện thất bại.</div>
        )}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-3xl rounded-3xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <div className="text-sm font-semibold text-slate-900">Chỉnh sửa sự kiện</div>
                <div className="mt-0.5 text-xs text-slate-500">{editing.title}</div>
              </div>
              <button type="button" className="lb-btn-outline" onClick={() => setEditing(null)}>
                Đóng
              </button>
            </div>

            <div className="p-5">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-1.5 md:col-span-2">
                  <label className="lb-label">Tên sự kiện</label>
                  <input className="lb-input" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} />
                </div>

                <div className="space-y-1.5">
                  <label className="lb-label">Bắt đầu</label>
                  <input className="lb-input" type="datetime-local" value={editStartAt} onChange={(e) => setEditStartAt(e.target.value)} />
                </div>

                <div className="space-y-1.5">
                  <label className="lb-label">Kết thúc</label>
                  <input className="lb-input" type="datetime-local" value={editEndAt} onChange={(e) => setEditEndAt(e.target.value)} />
                </div>

                <div className="space-y-1.5">
                  <label className="lb-label">Loại</label>
                  <select className="lb-input" value={editIsPaid ? 'PAID' : 'FREE'} onChange={(e) => setEditIsPaid(e.target.value === 'PAID')}>
                    <option value="FREE">Miễn phí</option>
                    <option value="PAID">Có phí</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="lb-label">Giá (nếu có phí)</label>
                  <input
                    className="lb-input"
                    type="text"
                    inputMode="numeric"
                    value={editPriceInput}
                    onChange={(e) => {
                      const digitsOnly = (e.target.value || '').replace(/\D/g, '')
                      const normalized = digitsOnly.replace(/^0+(\d)/, '$1')
                      setEditPriceInput(normalized)
                    }}
                    disabled={!editIsPaid}
                  />
                  {editIsPaid && <div className="text-xs text-slate-500">{`${editPrice.toLocaleString('vi-VN')}đ`}</div>}
                </div>

                <div className="space-y-1.5">
                  <label className="lb-label">Số lượng tối thiểu (nếu có phí)</label>
                  <input
                    className="lb-input"
                    type="text"
                    inputMode="numeric"
                    value={editMinParticipantsInput}
                    onChange={(e) => {
                      const digitsOnly = (e.target.value || '').replace(/\D/g, '')
                      const normalized = digitsOnly.replace(/^0+(\d)/, '$1')
                      setEditMinParticipantsInput(normalized)
                    }}
                    disabled={!editIsPaid}
                  />
                </div>

                <div className="space-y-1.5 md:col-span-2">
                  <label className="lb-label">Địa điểm</label>
                  <input className="lb-input" value={editLocation} onChange={(e) => setEditLocation(e.target.value)} />
                </div>

                <div className="space-y-1.5 md:col-span-2">
                  <label className="lb-label">Mô tả</label>
                  <textarea
                    className="lb-input min-h-[90px]"
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                  />
                </div>
              </div>

              {updateMutation.isError && (
                <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">Cập nhật thất bại.</div>
              )}

              <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-end">
                <button type="button" className="lb-btn-outline" onClick={() => setEditing(null)} disabled={updateMutation.isPending}>
                  Hủy
                </button>
                <button
                  type="button"
                  className="lb-btn lb-btn-primary disabled:opacity-50"
                  disabled={!canSave || updateMutation.isPending}
                  onClick={() => updateMutation.mutate()}
                >
                  {updateMutation.isPending ? 'Đang lưu...' : 'Lưu thay đổi'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function EventRow({
  item,
  busy,
  onEdit,
  onDelete,
  onCheckIn,
  onActivatePayment,
}: {
  item: LeaderEventDto
  busy: boolean
  onEdit: () => void
  onDelete: () => void
  onCheckIn: () => void
  onActivatePayment: () => void
}) {
  const start = formatDateTime(item.startAt)
  const end = formatDateTime(item.endAt)
  const badge = item.isPaid ? `Có phí • ${formatCurrency(item.price)}` : 'Miễn phí'
  const minP = Number(item.minParticipants || 0)
  const regC = Number(item.registeredCount || 0)
  const enoughParticipants = minP <= 0 || regC >= minP
  const canActivatePayment = !!item.isPaid && (item.price || 0) > 0 && !item.paymentActive && enoughParticipants

  return (
    <div className="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <div className="truncate text-sm font-semibold text-slate-900">{item.title}</div>
        <div className="mt-1 text-sm text-slate-600">{start} → {end}</div>
        <div className="mt-1 text-xs text-slate-500">{item.location || '—'}</div>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2">
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">{badge}</span>
        {!!item.isPaid && !item.paymentActive && minP > 0 && (
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
            {`Đăng ký: ${regC}/${minP}`}
          </span>
        )}
        {canActivatePayment && (
          <button type="button" className="lb-btn-outline px-3 py-1.5 text-xs" onClick={onActivatePayment} disabled={busy}>
            Mở thanh toán
          </button>
        )}
        <button type="button" className="lb-btn-outline px-3 py-1.5 text-xs" onClick={onCheckIn} disabled={busy}>
          Check-in
        </button>
        <button type="button" className="lb-btn-outline px-3 py-1.5 text-xs" onClick={onEdit} disabled={busy}>
          Sửa
        </button>
        <button type="button" className="lb-btn-outline px-3 py-1.5 text-xs" onClick={onDelete} disabled={busy}>
          Xóa
        </button>
      </div>
    </div>
  )
}

function TabPill({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={active ? 'lb-btn lb-btn-primary px-3 py-1.5 text-xs' : 'lb-btn-outline px-3 py-1.5 text-xs'}
    >
      {label}
    </button>
  )
}

function formatCurrency(v: number) {
  const n = Number(v || 0)
  return `${n.toLocaleString('vi-VN')}đ`
}

function formatDateTime(v: string) {
  const d = new Date(v)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleString('vi-VN', { hour12: false })
}

function toDateTimeLocalValue(v: string) {
  const d = new Date(v)
  if (Number.isNaN(d.getTime())) return ''

  const pad = (n: number) => String(n).padStart(2, '0')
  const yyyy = d.getFullYear()
  const mm = pad(d.getMonth() + 1)
  const dd = pad(d.getDate())
  const hh = pad(d.getHours())
  const mi = pad(d.getMinutes())

  return `${yyyy}-${mm}-${dd}T${hh}:${mi}`
}
