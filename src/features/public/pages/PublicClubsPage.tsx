import { useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiPublicListClubs, type PublicClubItem } from '../../../api/public'
import { apiStudentMyMemberships } from '../../../api/student'
import { type AuthState, useAuthStore } from '../../auth/store/authStore'

export function PublicClubsPage() {
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const isAuthenticated = useAuthStore((s: AuthState) => s.isAuthenticated)
  const user = useAuthStore((s: AuthState) => s.user)

  const membershipsQuery = useQuery({
    queryKey: ['student', 'memberships'],
    queryFn: apiStudentMyMemberships,
    enabled: isAuthenticated && user?.role === 'STUDENT',
  })

  const query = useQuery({
    queryKey: ['public', 'clubs', { q }],
    queryFn: () => apiPublicListClubs({ q: q.trim() || undefined, limit: 30 }),
  })

  const items = useMemo(() => {
    const all = query.data?.items ?? []
    if (!(isAuthenticated && user?.role === 'STUDENT')) return all

    const joinedClubIds = new Set(
      (membershipsQuery.data?.items ?? [])
        .filter((m) => String(m.status) !== 'LEFT')
        .map((m) => m.club?.id)
        .filter(Boolean) as string[]
    )

    return all.filter((c) => !joinedClubIds.has(c.id))
  }, [query.data, isAuthenticated, user, membershipsQuery.data])

  return (
    <div className="lb-shell">
      <div className="lb-container py-16">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="lb-badge">Khám phá ngay</div>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
              Câu lạc bộ
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Tìm kiếm và chọn câu lạc bộ phù hợp
            </p>
          </div>
          <div className="w-full sm:w-[360px]">
            <input
              className="w-full rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm outline-none ring-orange-200 focus:border-orange-300 focus:ring-4"
              placeholder="Tìm kiếm CLB..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {query.isLoading && (
            <div className="md:col-span-3 lb-card-muted p-6 text-sm text-slate-600">Đang tải...</div>
          )}
          {query.isError && (
            <div className="md:col-span-3 rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
              Không tải được danh sách CLB.
            </div>
          )}
          {!query.isLoading && !query.isError && items.length === 0 && (
            <div className="md:col-span-3 lb-card-muted p-8 text-center">
              <div className="mx-auto max-w-md">
                <div className="text-base font-semibold text-slate-900">Không tìm thấy câu lạc bộ</div>
                <div className="mt-1 text-sm text-slate-600">Thử tìm kiếm với từ khóa khác</div>
              </div>
            </div>
          )}

          {items.map((c) => (
            <ClubCard
              key={c.id}
              club={c}
              onOpen={() => navigate(`/clubs/${c.id}`)}
              onJoin={() => {
                if (isAuthenticated && user?.role === 'STUDENT') {
                  navigate(`/clubs/${c.id}/enroll`)
                  return
                }
                navigate('/login')
              }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

function ClubCard({
  club,
  onJoin,
  onOpen,
}: {
  club: PublicClubItem
  onJoin: () => void
  onOpen: () => void
}) {
  return (
    <button
      type="button"
      className="lb-card p-5 text-left transition hover:-translate-y-0.5 hover:shadow-lg"
      onClick={onOpen}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="truncate text-base font-semibold text-slate-900">{club.name}</div>
          <div className="mt-1 line-clamp-2 text-sm text-slate-600">{club.description || '—'}</div>
        </div>
      </div>
      <button
        type="button"
        className="mt-4 w-full lb-btn lb-btn-primary"
        onClick={(e) => {
          e.stopPropagation()
          onJoin()
        }}
      >
        Đăng ký tham gia
      </button>
    </button>
  )
}
