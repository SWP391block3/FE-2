import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { apiStudentMyMemberships } from '../../../api/student'

export function MyClubsPage() {
  const navigate = useNavigate()

  const { data, isLoading, isError } = useQuery({
    queryKey: ['student', 'memberships'],
    queryFn: apiStudentMyMemberships,
  })

  const items = data?.items ?? []

  return (
    <div className="lb-shell">
      <section className="bg-white">
        <div className="lb-container py-16">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="lb-badge">Sinh viên</div>
              <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">CLB của tôi</h1>
              <p className="mt-2 text-sm text-slate-600">Theo dõi trạng thái tham gia và truy cập nhanh vào CLB.</p>
            </div>

            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
              <button type="button" onClick={() => navigate('/clubs')} className="w-full lb-btn-outline sm:w-auto">
                Khám phá CLB
              </button>
            </div>
          </div>

          <div className="mt-10 lb-card p-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-semibold text-slate-900">Danh sách CLB</div>
              </div>
              <span className="lb-badge">{items.length}</span>
            </div>

            <div className="mt-4 grid gap-3">
              {isLoading && (
                <div className="lb-card-muted p-4 text-sm text-slate-600">Đang tải...</div>
              )}
              {isError && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  Không tải được danh sách CLB.
                </div>
              )}
              {!isLoading && !isError && items.length === 0 && (
                <div className="lb-card-muted p-4 text-sm text-slate-600">Bạn chưa tham gia CLB nào.</div>
              )}

              {items.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => m.club?.id && navigate(`/my-clubs/${m.club.id}`)}
                  className="group rounded-2xl border border-slate-200 bg-white p-4 text-left transition hover:bg-slate-50"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-slate-900">
                        {m.club?.name ?? 'Unknown club'}
                      </div>
                      <div className="mt-1 line-clamp-2 text-sm text-slate-600">{m.club?.description ?? ''}</div>
                    </div>

                    <span className="shrink-0 rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white">
                      {String(m.status)}
                    </span>
                  </div>

                  {m.club?.id && (
                    <div className="mt-3 text-xs font-semibold text-slate-600 group-hover:text-slate-900">
                      Mở dashboard →
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
