 import { useQuery } from '@tanstack/react-query'
 import { useNavigate } from 'react-router-dom'
 import { type AuthState, useAuthStore } from '../../auth/store/authStore'
 import { apiPublicListClubs, apiPublicStats } from '../../../api/public'
 
 export function HomePage() {
  const navigate = useNavigate()
  const isAuthenticated = useAuthStore((s: AuthState) => s.isAuthenticated)

  const statsQuery = useQuery({
    queryKey: ['public', 'stats'],
    queryFn: apiPublicStats,
  })

  const clubsQuery = useQuery({
    queryKey: ['public', 'clubs', { limit: 3 }],
    queryFn: () => apiPublicListClubs({ limit: 3 }),
  })

  const totalClubs = statsQuery.data?.totals.clubs
  const totalStudents = statsQuery.data?.totals.students
  const totalEvents = statsQuery.data?.totals.events
 
  return (
    <div className="lb-shell">
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(1200px_circle_at_20%_10%,rgba(249,115,22,0.18),transparent_55%),radial-gradient(1000px_circle_at_85%_0%,rgba(236,72,153,0.12),transparent_55%),linear-gradient(to_bottom,rgba(255,255,255,1),rgba(248,250,252,1))]" />

        <div className="lb-container relative py-16 sm:py-20">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-slate-900 text-[10px] font-extrabold text-white">
                ✓
              </span>
              <span>Nền tảng quản lý CLB toàn diện</span>
            </div>

            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-6xl">
              Quản lý câu lạc bộ
              <span className="bg-gradient-to-r from-orange-500 to-pink-500 bg-clip-text text-transparent">
                {' '}
                đơn giản hơn
              </span>
              <br />
              cho sinh viên & leader
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-base text-slate-600 sm:text-lg">
              Tham gia FPTClub để khám phá câu lạc bộ, đăng ký, theo dõi sự kiện và quản lý hoạt động hiệu quả.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              {!isAuthenticated && (
                <button type="button" onClick={() => navigate('/register')} className="lb-btn lb-btn-primary w-full sm:w-auto">
                  Đăng ký miễn phí
                </button>
              )}
              <button type="button" onClick={() => navigate('/about')} className="lb-btn-outline w-full sm:w-auto">
                Tìm hiểu thêm
              </button>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Stat label="Sinh viên" value={formatCount(totalStudents)} />
              <Stat label="Câu lạc bộ" value={formatCount(totalClubs)} />
              <Stat label="Sự kiện" value={formatCount(totalEvents)} />
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="lb-container py-16">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="lb-badge">Khám phá ngay</div>
              <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">Câu lạc bộ nổi bật</h2>
              <p className="mt-2 text-sm text-slate-600">Duyệt các CLB và tham gia phù hợp với bạn</p>
            </div>
            <div className="w-full sm:w-[360px]">
              <input
                className="w-full rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm outline-none ring-orange-200 focus:border-orange-300 focus:ring-4"
                placeholder="Tìm kiếm..."
              />
            </div>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {clubsQuery.isLoading && (
              <div className="md:col-span-3 lb-card-muted p-6 text-sm text-slate-600">Đang tải...</div>
            )}
            {clubsQuery.isError && (
              <div className="md:col-span-3 rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
                Không tải được danh sách CLB.
              </div>
            )}
            {!clubsQuery.isLoading && !clubsQuery.isError && (clubsQuery.data?.items ?? []).map((c) => (
              <FeatureCard key={c.id} title={c.name} desc={c.description || '—'} onClick={() => navigate('/clubs')} />
            ))}
          </div>
        </div>
      </section>

      <section className="bg-slate-50">
        <div className="lb-container pb-16 pt-14">
          <div className="grid gap-4 md:grid-cols-3">
            <InfoCard title="Quản lý CLB" desc="Công cụ quản lý toàn diện cho các CLB" />
            <InfoCard title="Sự kiện" desc="Tổ chức và tham gia sự kiện dễ dàng" />
            <InfoCard title="Kết nối" desc="Kết nối với sinh viên có cùng đam mê" />
            <InfoCard title="Báo cáo" desc="Hệ thống báo cáo và phản hồi minh bạch" />
            <InfoCard title="Thông báo" desc="Cập nhật thông tin nhanh chóng và kịp thời" />
            <InfoCard title="Phát triển" desc="Nâng cao kỹ năng và kinh nghiệm thực tế" />
          </div>

          <div className="mt-10 rounded-2xl bg-gradient-to-r from-orange-500 to-pink-500 px-6 py-8 text-white shadow-[0_30px_70px_-55px_rgba(249,115,22,0.9)]">
            <div className="grid gap-6 text-center sm:grid-cols-3">
              <BigStat label="Câu lạc bộ" value={formatCount(totalClubs)} />
              <BigStat label="Sinh viên" value={formatCount(totalStudents)} />
              <BigStat label="Sự kiện" value={formatCount(totalEvents)} />
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="lb-card p-5 text-center">
      <div className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">{value}</div>
      <div className="mt-1 text-xs font-semibold text-slate-600">{label}</div>
    </div>
  )
}

function FeatureCard({
  title,
  desc,
  onClick,
}: {
  title: string
  desc: string
  onClick?: () => void
}) {
  return (
    <button type="button" className="lb-card p-5 text-left" onClick={onClick}>
      <div className="text-base font-semibold text-slate-900">{title}</div>
      <div className="mt-1 text-sm text-slate-600">{desc}</div>
      <div className="mt-4 inline-flex rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white">Xem chi tiết</div>
    </button>
  )
}

function formatCount(v: number | undefined) {
  if (typeof v !== 'number') return '—'
  return new Intl.NumberFormat('vi-VN').format(v)
}

function InfoCard({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="lb-card p-5">
      <div className="text-base font-semibold text-slate-900">{title}</div>
      <div className="mt-1 text-sm text-slate-600">{desc}</div>
    </div>
  )
}

function BigStat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-3xl font-extrabold tracking-tight">{value}</div>
      <div className="mt-1 text-sm text-white/80">{label}</div>
    </div>
  )
}
