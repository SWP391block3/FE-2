 import type { ReactNode } from 'react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  apiLeaderGetEnrollForm,
  apiLeaderKickMembership,
  apiLeaderMembers,
  apiLeaderMembershipDetail,
} from '../../../../api/leader'

export function LeaderClubPage() {
  const [selectedMembershipId, setSelectedMembershipId] = useState<string | null>(null)
  const qc = useQueryClient()

  const activeQuery = useQuery({
    queryKey: ['leader', 'members', 'ACTIVE'],
    queryFn: () => apiLeaderMembers({ status: 'ACTIVE' }),
  })

  const detailQuery = useQuery({
    queryKey: ['leader', 'membership-detail', selectedMembershipId],
    queryFn: async () => {
      if (!selectedMembershipId) throw new Error('Missing membershipId')
      return apiLeaderMembershipDetail(selectedMembershipId)
    },
    enabled: !!selectedMembershipId,
  })

  const enrollFormQuery = useQuery({
    queryKey: ['leader', 'enroll-form'],
    queryFn: () => apiLeaderGetEnrollForm(),
  })

  const active = activeQuery.data?.items ?? []

  const [kickMembershipId, setKickMembershipId] = useState<string | null>(null)
  const [kickNote, setKickNote] = useState('')

  const kickMutation = useMutation({
    mutationFn: async (params: { membershipId: string; note: string }) =>
      apiLeaderKickMembership(params.membershipId, { note: params.note.trim() || undefined }),
    onSuccess: async () => {
      setKickMembershipId(null)
      setKickNote('')
      await qc.invalidateQueries({ queryKey: ['leader', 'members'] })
      await qc.invalidateQueries({ queryKey: ['leader', 'dashboard'] })
    },
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-600">
            Quản lý
          </div>
          <div className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900">Câu lạc bộ</div>
          <div className="mt-1 text-sm text-slate-600">
            Quản lý thành viên, duyệt đăng ký, báo cáo và thông báo
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <SectionCard title="Thành viên" desc="Danh sách thành viên đang hoạt động">
          <MemberList
            isLoading={activeQuery.isLoading}
            isError={activeQuery.isError}
            items={active}
            onSelect={(id) => setSelectedMembershipId(id)}
            onKick={(id) => {
              setKickMembershipId(id)
              setKickNote('')
            }}
          />
        </SectionCard>
        <SectionCard title="Yêu cầu tham gia" desc="Xem và duyệt sinh viên đăng ký">
          <div className="space-y-3">
            <div className="text-sm text-slate-600">
              Xem hồ sơ và câu trả lời form đăng ký của sinh viên
            </div>
            <Link
              to="/leader/membership-requests"
              className="lb-btn lb-btn-primary inline-block"
            >
              Xem yêu cầu tham gia
            </Link>
          </div>
        </SectionCard>
      </div>

      {selectedMembershipId && (
        <MemberDetailModal
          isLoading={detailQuery.isLoading}
          isError={detailQuery.isError}
          data={detailQuery.data?.membership || null}
          enrollFields={enrollFormQuery.data?.form?.fields || []}
          onClose={() => setSelectedMembershipId(null)}
        />
      )}

      {kickMembershipId && (
        <KickMemberModal
          busy={kickMutation.isPending}
          note={kickNote}
          onChangeNote={setKickNote}
          onClose={() => {
            if (kickMutation.isPending) return
            setKickMembershipId(null)
            setKickNote('')
          }}
          onConfirm={() => kickMutation.mutate({ membershipId: kickMembershipId, note: kickNote })}
        />
      )}
    </div>
  )
}

function SectionCard({
  title,
  desc,
  children,
}: {
  title: string
  desc: string
  children?: ReactNode
}) {
  return (
    <div className="lb-card p-6">
      <div className="text-base font-semibold text-slate-900">{title}</div>
      <div className="mt-1 text-sm text-slate-600">{desc}</div>
      <div className="mt-4 lb-card-muted p-4 text-sm text-slate-600">
        {children ?? '(Sắp có)'}
      </div>
    </div>
  )
}

function MemberList({
  isLoading,
  isError,
  items,
  onSelect,
  onKick,
}: {
  isLoading: boolean
  isError: boolean
  items: Array<any>
  onSelect: (membershipId: string) => void
  onKick: (membershipId: string) => void
}) {
  if (isLoading) return <div>Đang tải...</div>
  if (isError) return <div className="text-red-700">Không tải được dữ liệu.</div>
  if (items.length === 0) return <div>Chưa có thành viên.</div>

  return (
    <div className="space-y-2">
      {items.slice(0, 20).map((m) => (
        <div
          key={m.id}
          className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-900"
        >
          <button
            type="button"
            onClick={() => onSelect(String(m.id))}
            className="w-full text-left hover:bg-slate-50 rounded-lg p-1"
          >
            <div className="font-semibold">{m.user?.fullName || m.user?.email || 'Không xác định'}</div>
            <div className="mt-0.5 text-xs text-slate-600">
              MSSV: {m.user?.studentId ?? '—'} | Ngành: {m.user?.major ?? '—'}
            </div>
          </button>

          <div className="mt-2 flex justify-end">
            <button
              type="button"
              className="lb-btn-outline px-3 py-1.5 text-xs"
              onClick={() => onKick(String(m.id))}
            >
              Kick
            </button>
          </div>
        </div>
      ))}
      {items.length > 20 && (
        <div className="text-xs text-slate-600">Hiển thị 20/{items.length} thành viên.</div>
      )}
    </div>
  )
}

function KickMemberModal({
  busy,
  note,
  onChangeNote,
  onClose,
  onConfirm,
}: {
  busy: boolean
  note: string
  onChangeNote: (v: string) => void
  onClose: () => void
  onConfirm: () => void
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-lg rounded-3xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <div className="text-sm font-semibold text-slate-900">Kick thành viên</div>
            <div className="mt-0.5 text-xs text-slate-500">Xóa thành viên khỏi CLB và gửi note cho bạn ấy</div>
          </div>
          <button type="button" className="lb-btn-outline" onClick={onClose} disabled={busy}>
            Đóng
          </button>
        </div>

        <div className="p-5 space-y-3">
          <div className="space-y-1.5">
            <label className="lb-label">Note gửi cho thành viên (tuỳ chọn)</label>
            <textarea
              className="lb-input min-h-[110px]"
              placeholder="VD: Bạn vi phạm nội quy CLB..."
              value={note}
              onChange={(e) => onChangeNote(e.target.value)}
              disabled={busy}
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" className="lb-btn-outline" onClick={onClose} disabled={busy}>
              Hủy
            </button>
            <button type="button" className="lb-btn lb-btn-primary disabled:opacity-50" onClick={onConfirm} disabled={busy}>
              {busy ? 'Đang kick...' : 'Xác nhận kick'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function MemberDetailModal({
  isLoading,
  isError,
  data,
  enrollFields,
  onClose,
}: {
  isLoading: boolean
  isError: boolean
  data: any | null
  enrollFields: Array<{ id: string; label: string }>
  onClose: () => void
}) {
  const user = data?.user || null

  const answers = useMemo(() => {
    const arr = data?.enrollSubmission?.answers
    return Array.isArray(arr) ? arr : []
  }, [data])

  const labelByFieldId = useMemo(() => {
    const m = new Map<string, string>()
    for (const f of enrollFields || []) {
      if (f?.id) m.set(String(f.id), String(f.label || f.id))
    }
    return m
  }, [enrollFields])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-3xl rounded-3xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <div className="text-sm font-semibold text-slate-900">Chi tiết thành viên</div>
            <div className="mt-0.5 text-xs text-slate-500">
              {user?.fullName || user?.email || '—'}
            </div>
          </div>
          <button type="button" className="lb-btn-outline" onClick={onClose}>
            Đóng
          </button>
        </div>

        <div className="p-5">
          {isLoading && <div className="lb-card-muted p-4 text-sm text-slate-600">Đang tải...</div>}
          {isError && <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">Không tải được dữ liệu.</div>}

          {!isLoading && !isError && !data && (
            <div className="lb-card-muted p-4 text-sm text-slate-600">Không có dữ liệu.</div>
          )}

          {!isLoading && !isError && data && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="text-sm font-semibold text-slate-900 mb-2">Thông tin cá nhân</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-slate-600">Email:</span>
                    <div className="font-medium text-slate-900">{user?.email || '—'}</div>
                  </div>
                  <div>
                    <span className="text-slate-600">Họ tên:</span>
                    <div className="font-medium text-slate-900">{user?.fullName || '—'}</div>
                  </div>
                  <div>
                    <span className="text-slate-600">MSSV:</span>
                    <div className="font-medium text-slate-900">{user?.studentId || '—'}</div>
                  </div>
                  <div>
                    <span className="text-slate-600">SĐT:</span>
                    <div className="font-medium text-slate-900">{user?.phone || '—'}</div>
                  </div>
                  <div>
                    <span className="text-slate-600">Ngành:</span>
                    <div className="font-medium text-slate-900">{user?.major || '—'}</div>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="text-slate-600">Địa chỉ:</span>
                    <div className="font-medium text-slate-900">{user?.address || '—'}</div>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="text-sm font-semibold text-slate-900 mb-2">Thông tin tham gia</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-slate-600">Trạng thái:</span>
                    <div className="font-medium text-slate-900">{data.status}</div>
                  </div>
                  <div>
                    <span className="text-slate-600">Ngày tham gia:</span>
                    <div className="font-medium text-slate-900">{new Date(data.createdAt).toLocaleString('vi-VN', { hour12: false })}</div>
                  </div>
                </div>
              </div>

              {answers.length > 0 && (
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <div className="text-sm font-semibold text-slate-900 mb-2">Câu trả lời đăng ký</div>
                  <div className="space-y-2">
                    {answers.map((a: any) => (
                      <div key={String(a.fieldId)} className="text-sm">
                        <div className="text-slate-600">{labelByFieldId.get(String(a.fieldId)) || String(a.fieldId)}:</div>
                        <div className="font-medium text-slate-900 bg-slate-50 p-2 rounded">
                          {Array.isArray(a.value) ? a.value.join(', ') : String(a.value || '—')}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
