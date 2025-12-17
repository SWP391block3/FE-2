import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router-dom'
import { apiPublicGetClubDetail, apiPublicListClubs } from '../../../api/public'
import { apiStudentMyMemberships } from '../../../api/student'
import { type AuthState, useAuthStore } from '../../auth/store/authStore'

export function PublicClubDetailPage() {
  const navigate = useNavigate()
  const { clubId } = useParams()

  const isAuthenticated = useAuthStore((s: AuthState) => s.isAuthenticated)
  const user = useAuthStore((s: AuthState) => s.user)

  const detailQuery = useQuery({
    queryKey: ['public', 'club', clubId],
    queryFn: async () => {
      if (!clubId) throw new Error('Missing clubId')
      return apiPublicGetClubDetail(clubId)
    },
    enabled: !!clubId,
  })

  const clubsQuery = useQuery({
    queryKey: ['public', 'clubs', { limit: 200 }],
    queryFn: () => apiPublicListClubs({ limit: 200 }),
    enabled: !!clubId && detailQuery.isError,
  })

  const membershipsQuery = useQuery({
    queryKey: ['student', 'memberships'],
    queryFn: apiStudentMyMemberships,
    enabled: isAuthenticated && user?.role === 'STUDENT',
  })

  const club = useMemo(() => {
    if (!clubId) return null
    const fromDetail = detailQuery.data?.club || null
    if (fromDetail) return fromDetail
    return (clubsQuery.data?.items ?? []).find((c) => c.id === clubId) || null
  }, [clubId, clubsQuery.data, detailQuery.data])

  const myMembership = useMemo(() => {
    if (!(isAuthenticated && user?.role === 'STUDENT' && clubId)) return null
    return (
      membershipsQuery.data?.items ?? []
    ).find((m) => m.club?.id === clubId) || null
  }, [clubId, isAuthenticated, user, membershipsQuery.data])

  const cover = useMemo(
    () =>
      getCoverById(clubId || '', {
        coverImageUrl: club?.coverImageUrl,
        bannerImageUrl: club?.bannerImageUrl,
        tags: club?.tags,
      }),
    [clubId, club]
  )

  if (!clubId) {
    return (
      <div className="lb-container py-10">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">Thiếu mã CLB.</div>
      </div>
    )
  }

  if (detailQuery.isLoading) {
    return (
      <div className="lb-container py-10">
        <div className="lb-card-muted p-6 text-sm text-slate-600">Đang tải...</div>
      </div>
    )
  }

  if ((detailQuery.isError && clubsQuery.isError) || !club) {
    return (
      <div className="lb-container py-10">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">Không tìm thấy câu lạc bộ.</div>
        <button className="mt-4 lb-btn" type="button" onClick={() => navigate('/clubs')}>Quay lại danh sách CLB</button>
      </div>
    )
  }

  const joinDisabled = !!myMembership && String(myMembership.status) !== 'LEFT'

  return (
    <div className="lb-shell">
      <section className="relative overflow-hidden">
        {!!cover.bannerImageUrl ? (
          <>
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url('${cover.bannerImageUrl}')` }}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-black/15 to-white/70" />
            <div className="absolute inset-0 bg-black/10" />
          </>
        ) : (
          <>
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(120deg, ${cover.from}, ${cover.to})`,
              }}
            />
            <div
              className="absolute inset-0 opacity-25"
              style={{ backgroundImage: `url('${cover.patternDataUrl}')` }}
            />
          </>
        )}
        <div className="relative">
          <div className="lb-container py-14">
            <div className="grid gap-8 lg:grid-cols-[1.3fr_0.7fr]">
              <div>
                <div className="inline-flex max-w-3xl flex-col gap-4 rounded-3xl border border-white/35 bg-white/75 p-6 shadow-sm backdrop-blur">
                  <div className="inline-flex items-center gap-2 rounded-full bg-white/70 px-3 py-1 text-xs font-semibold text-slate-900 backdrop-blur">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: cover.dot }} />
                    <span>Câu lạc bộ</span>
                  </div>

                  <div className="flex items-start gap-4">
                    {cover.coverImageUrl ? (
                      <img
                        src={cover.coverImageUrl}
                        alt={club.name}
                        className="h-14 w-14 shrink-0 rounded-full border border-white/60 bg-white object-cover shadow"
                      />
                    ) : (
                      <div className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-white/60 bg-slate-900 text-sm font-extrabold text-white shadow">
                        {getInitials(club.name)}
                      </div>
                    )}

                    <div className="min-w-0">
                      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
                        {club.name}
                      </h1>
                      <p className="mt-3 max-w-2xl text-sm text-slate-700 sm:text-base">{club.description || '—'}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {cover.tags.map((t) => (
                      <span key={t} className="rounded-full bg-white/70 px-3 py-1 text-xs font-semibold text-slate-800 backdrop-blur">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="rounded-3xl border border-white/50 bg-white/70 p-5 backdrop-blur">
                <div className="text-sm font-semibold text-slate-900">Tham gia ngay</div>
                <div className="mt-1 text-sm text-slate-700">Đăng ký để nhận thông báo và tham gia hoạt động.</div>

                {isAuthenticated && user?.role === 'STUDENT' && myMembership && String(myMembership.status) !== 'LEFT' ? (
                  <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-4">
                    <div className="text-sm font-semibold text-slate-900">Trạng thái của bạn</div>
                    <div className="mt-1 text-sm text-slate-700">{formatMembershipStatus(String(myMembership.status))}</div>
                    {String(myMembership.status) === 'ACTIVE' && (
                      <button
                        className="mt-3 w-full lb-btn lb-btn-primary"
                        type="button"
                        onClick={() => navigate(`/my-clubs/${club.id}`)}
                      >
                        Mở trang CLB
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="mt-4 grid gap-2">
                    <button
                      className="w-full lb-btn lb-btn-primary"
                      type="button"
                      disabled={joinDisabled}
                      onClick={() => {
                        if (!(isAuthenticated && user?.role === 'STUDENT')) {
                          navigate('/login')
                          return
                        }
                        navigate(`/clubs/${club.id}/enroll`)
                      }}
                    >
                      {isAuthenticated && user?.role === 'STUDENT' ? 'Đăng ký tham gia' : 'Đăng nhập để tham gia'}
                    </button>
                    <button className="w-full lb-btn-outline" type="button" onClick={() => navigate('/clubs')}>
                      Quay lại
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="lb-container py-12">
          <div className="grid gap-6 lg:grid-cols-3">
            <InfoCard title="Hoạt động" desc="Workshop, sinh hoạt theo chủ đề, dự án và sự kiện cộng đồng." icon="A" />
            <InfoCard title="Kỹ năng" desc="Nâng cao kỹ năng chuyên môn, teamwork và trình bày." icon="K" />
            <InfoCard title="Kết nối" desc="Kết nối bạn bè, mentor, leader và các CLB khác." icon="C" />
          </div>

          {Array.isArray(club.highlights) && club.highlights.length > 0 ? (
            <div className="mt-8 grid gap-6 lg:grid-cols-3">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 lg:col-span-2">
                <div className="text-sm font-semibold text-slate-900">Tổng quan</div>

                {Array.isArray(club.highlights) && club.highlights.length > 0 && (
                  <div className="mt-4">
                    <div className="text-xs font-semibold text-slate-600">Điểm nổi bật</div>
                    <ul className="mt-2 space-y-2 text-sm text-slate-700">
                      {club.highlights.map((h, idx) => (
                        <li key={`${idx}-${h}`} className="flex gap-2">
                          <span className="mt-1 inline-block h-2 w-2 shrink-0 rounded-full bg-slate-900" />
                          <span className="min-w-0">{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          ) : null}

        </div>
      </section>
    </div>
  )
}

function InfoCard({ title, desc, icon }: { title: string; desc: string; icon: string }) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6">
      <div className="flex items-center gap-3">
        <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-900 text-sm font-extrabold text-white">
          {icon}
        </div>
        <div>
          <div className="text-sm font-semibold text-slate-900">{title}</div>
          <div className="mt-1 text-sm text-slate-600">{desc}</div>
        </div>
      </div>
    </div>
  )
}

function formatMembershipStatus(status: string) {
  if (status === 'PENDING') return 'Đang chờ duyệt'
  if (status === 'ACTIVE') return 'Đã là thành viên'
  if (status === 'REJECTED') return 'Bị từ chối'
  if (status === 'LEFT') return 'Đã rời'
  return status
}

function getCoverById(
  clubId: string,
  pref?: { coverImageUrl?: string; bannerImageUrl?: string; tags?: string[] }
) {
  const palettes = [
    { from: '#fdba74', to: '#f472b6', dot: '#fb7185' },
    { from: '#93c5fd', to: '#c4b5fd', dot: '#818cf8' },
    { from: '#86efac', to: '#60a5fa', dot: '#34d399' },
    { from: '#fda4af', to: '#facc15', dot: '#fb7185' },
    { from: '#a7f3d0', to: '#fca5a5', dot: '#10b981' },
  ]

  const idx = Math.abs(hashCode(clubId)) % palettes.length
  const pal = palettes[idx]

  const patternDataUrl = makePatternDataUrl(pal.dot)

  return {
    ...pal,
    patternDataUrl,
    tags: Array.isArray(pref?.tags) && pref?.tags.length > 0 ? pref.tags : guessTags(clubId),
    coverImageUrl: pref?.coverImageUrl || '',
    bannerImageUrl: pref?.bannerImageUrl || '',
  }
}

function makePatternDataUrl(dot: string) {
  const svg = `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">\n  <rect width="120" height="120" fill="transparent"/>\n  <g fill="${dot}">\n    <circle cx="12" cy="12" r="3" opacity="0.8"/>\n    <circle cx="60" cy="18" r="3" opacity="0.55"/>\n    <circle cx="100" cy="40" r="3" opacity="0.55"/>\n    <circle cx="22" cy="62" r="3" opacity="0.55"/>\n    <circle cx="70" cy="82" r="3" opacity="0.55"/>\n    <circle cx="108" cy="108" r="3" opacity="0.55"/>\n  </g>\n</svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

function guessTags(seed: string) {
  const s = String(seed).toLowerCase()
  if (s.includes('ai') || s.includes('data')) return ['AI', 'Dự án', 'Workshop']
  if (s.includes('security')) return ['Bảo mật', 'CTF', 'Lab']
  if (s.includes('design')) return ['UI/UX', 'Branding', 'Portfolio']
  if (s.includes('music') || s.includes('dance')) return ['Biểu diễn', 'Luyện tập', 'Sự kiện']
  if (s.includes('english')) return ['Speaking', 'Debate', 'Giao tiếp']
  return ['Cộng đồng', 'Hoạt động', 'Kết nối']
}

function hashCode(str: string) {
  let h = 0
  for (let i = 0; i < str.length; i++) {
    h = (h << 5) - h + str.charCodeAt(i)
    h |= 0
  }
  return h
}

function getInitials(name: string) {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)

  if (parts.length === 0) return 'CLB'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase()
}
