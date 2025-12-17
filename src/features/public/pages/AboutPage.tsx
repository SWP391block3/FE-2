import { useQuery } from '@tanstack/react-query'
import { apiPublicStats } from '../../../api/public'

export function AboutPage() {
  const statsQuery = useQuery({
    queryKey: ['public', 'stats'],
    queryFn: apiPublicStats,
  })

  const clubs = statsQuery.data?.totals?.clubs
  const students = statsQuery.data?.totals?.students
  const events = statsQuery.data?.totals?.events

  return (
    <div className="lb-shell">
      <div className="lb-container py-16">
        <div className="text-center">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Về FPTClub</h1>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-600">
            Nền tảng quản lý và kết nối các câu lạc bộ sinh viên tại FPT University
          </p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          <div className="lb-card p-6">
            <div className="text-lg font-semibold text-slate-900">Sứ mệnh</div>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              FPTClub được xây dựng nhằm tạo ra một môi trường kết nối, hỗ trợ sinh viên tham gia
              và quản lý các hoạt động câu lạc bộ một cách dễ dàng và hiệu quả.
            </p>
          </div>
          <div className="lb-card p-6">
            <div className="text-lg font-semibold text-slate-900">Giá trị</div>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Minh bạch báo cáo, cập nhật thông báo nhanh chóng, và tạo điều kiện để sinh viên
              phát triển kỹ năng qua các sự kiện thực tế.
            </p>
          </div>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          <Card title="Quản lý CLB" desc="Công cụ quản lý toàn diện cho các CLB sinh viên" />
          <Card title="Sự kiện" desc="Tổ chức và tham gia các sự kiện một cách dễ dàng" />
          <Card title="Kết nối" desc="Kết nối với sinh viên có cùng sở thích và đam mê" />
        </div>

        <div className="mt-10 rounded-2xl bg-gradient-to-r from-orange-500 to-pink-500 px-6 py-8 text-white">
          <div className="grid gap-6 text-center sm:grid-cols-3">
            <BigStat label="Câu lạc bộ" value={typeof clubs === 'number' ? String(clubs) : '—'} />
            <BigStat label="Sinh viên" value={typeof students === 'number' ? String(students) : '—'} />
            <BigStat label="Sự kiện" value={typeof events === 'number' ? String(events) : '—'} />
          </div>
        </div>
      </div>
    </div>
  )
}

function Card({ title, desc }: { title: string; desc: string }) {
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
