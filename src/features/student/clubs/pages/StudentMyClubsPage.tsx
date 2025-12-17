 import { useQuery } from '@tanstack/react-query'
 import { apiStudentMyMemberships } from '../../../../api/student'
 
export function StudentMyClubsPage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['student', 'memberships'],
    queryFn: apiStudentMyMemberships,
  })

  const items = data?.items ?? []

  return (
    <div className="space-y-6">
      <div>
        <div className="text-2xl font-extrabold tracking-tight text-slate-900">Câu lạc bộ của tôi</div>
        <div className="mt-1 text-sm text-slate-600">
          Theo dõi trạng thái đăng ký ở các câu lạc bộ
        </div>
      </div>

      <div className="lb-card p-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="text-sm font-semibold text-slate-900">Trạng thái tham gia</div>
            <div className="mt-1 text-sm text-slate-600">
              Chờ duyệt • Đã duyệt • Bị từ chối
            </div>
          </div>
          <span className="lb-badge">{items.length}</span>
        </div>

        <div className="mt-4 grid gap-3">
          {isLoading && (
            <div className="lb-card-muted p-4 text-sm text-slate-600">Đang tải...</div>
          )}
          {isError && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              Không tải được danh sách tham gia.
            </div>
          )}
          {!isLoading && !isError && items.length === 0 && (
            <div className="lb-card-muted p-4 text-sm text-slate-600">Bạn chưa tham gia câu lạc bộ nào.</div>
          )}
          {items.map((m) => (
            <div key={m.id} className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-slate-900">
                    {m.club?.name ?? 'CLB không xác định'}
                  </div>
                  <div className="mt-1 line-clamp-2 text-sm text-slate-600">
                    {m.club?.description ?? ''}
                  </div>
                </div>
                <span className={"shrink-0 rounded-full px-3 py-1 text-xs font-semibold " + statusBadgeClass(String(m.status))}>
                  {formatMembershipStatus(String(m.status))}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function formatMembershipStatus(status: string) {
  if (status === 'PENDING') return 'Chờ duyệt'
  if (status === 'ACTIVE') return 'Đã duyệt'
  if (status === 'REJECTED') return 'Bị từ chối'
  if (status === 'LEFT') return 'Đã rời'
  return status
}

function statusBadgeClass(status: string) {
  if (status === 'ACTIVE') return 'bg-emerald-50 text-emerald-700'
  if (status === 'PENDING') return 'bg-amber-50 text-amber-700'
  if (status === 'REJECTED') return 'bg-rose-50 text-rose-700'
  if (status === 'LEFT') return 'bg-slate-100 text-slate-700'
  return 'bg-slate-100 text-slate-700'
}
