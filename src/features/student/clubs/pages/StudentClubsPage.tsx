import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { apiStudentListClubs } from '../../../../api/student'

export function StudentClubsPage() {
  const [q, setQ] = useState('')

  const queryKey = useMemo(() => ['student', 'clubs', { q }], [q])

  const { data, isLoading, isError } = useQuery({
    queryKey,
    queryFn: () => apiStudentListClubs({ q: q || undefined }),
  })

  const items = data?.items ?? []

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="text-2xl font-extrabold tracking-tight text-slate-900">Câu lạc bộ</div>
          <div className="mt-1 text-sm text-slate-600">
            Tìm kiếm và đăng ký tham gia câu lạc bộ bạn quan tâm
          </div>
        </div>

        <div className="w-full sm:w-[320px]">
          <input
            className="lb-input"
            placeholder="Tìm câu lạc bộ..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {isLoading && (
          <div className="lb-card-muted p-5 text-sm text-slate-600">Đang tải...</div>
        )}
        {isError && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
            Không tải được danh sách câu lạc bộ.
          </div>
        )}
        {!isLoading && !isError && items.length === 0 && (
          <div className="lb-card-muted p-5 text-sm text-slate-600">Không tìm thấy câu lạc bộ.</div>
        )}

        {items.map((c) => (
          <div key={c.id} className="lb-card p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="truncate text-base font-semibold text-slate-900">
                  {c.name}
                </div>
                <div className="mt-1 line-clamp-2 text-sm text-slate-600">
                  {c.description}
                </div>
              </div>

              <span className={"shrink-0 rounded-full px-3 py-1 text-xs font-semibold " + statusBadgeClass(c.status)}>
                {formatStatus(c.status)}
              </span>
            </div>

            <div className="mt-4 flex items-center justify-between">
              <div className="text-xs text-slate-500">Trạng thái được cập nhật theo thời gian thực</div>
              {c.status === 'ACTIVE' ? (
                <Link className="lb-btn" to={`/my-clubs/${c.id}`}>
                  Mở
                </Link>
              ) : (
                <Link className="lb-btn lb-btn-primary" to={`/clubs/${c.id}/enroll`}>
                  Đăng ký
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function formatStatus(status: string) {
  if (status === 'ACTIVE') return 'Đang hoạt động'
  if (status === 'PENDING') return 'Đang chờ'
  if (status === 'REJECTED') return 'Bị từ chối'
  if (status === 'LEFT') return 'Đã rời'
  return 'Chưa tham gia'
}

function statusBadgeClass(status: string) {
  if (status === 'ACTIVE') return 'bg-emerald-50 text-emerald-700'
  if (status === 'PENDING') return 'bg-amber-50 text-amber-700'
  if (status === 'REJECTED') return 'bg-rose-50 text-rose-700'
  if (status === 'LEFT') return 'bg-slate-100 text-slate-700'
  return 'bg-slate-100 text-slate-700'
}
