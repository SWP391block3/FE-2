 import { useMemo, useState } from 'react'
 import { useQuery } from '@tanstack/react-query'
 import { useNavigate } from 'react-router-dom'
 import { apiAdminDashboard } from '../../../../api/admin'

export function AdminDashboardPage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')

  const { data, isLoading, isError } = useQuery({
    queryKey: ['admin', 'dashboard'],
    queryFn: apiAdminDashboard,
  })

  const totals = data?.totals
  const usersByRole = data?.usersByRole

  const topClubs = useMemo(() => {
    const items = data?.clubs ?? []
    return [...items].sort((a, b) => (b.revenue ?? 0) - (a.revenue ?? 0)).slice(0, 20)
  }, [data?.clubs])

  const filteredClubs = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return topClubs
    return topClubs.filter((c) => String(c.name || '').toLowerCase().includes(q))
  }, [topClubs, search])

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-600">
            Quản trị
          </div>
          <div className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900">
            Bảng điều khiển hệ thống
          </div>
          <div className="mt-1 text-sm text-slate-600">
            Tổng quan người dùng, câu lạc bộ và tài chính
          </div>
        </div>

        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          <input
            className="lb-input rounded-full sm:w-[260px]"
            placeholder="Tìm kiếm..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Tổng người dùng" value={formatNumber(totals?.users)} />
        <StatCard title="Tổng CLB" value={formatNumber(totals?.clubs)} />
        <StatCard title="Sinh viên" value={formatNumber(usersByRole?.STUDENT)} />
        <StatCard title="Quản lý" value={formatNumber(usersByRole?.LEADER)} />
      </div>

      <div className="lb-card p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="text-base font-semibold text-slate-900">Báo cáo</div>
            {/* <div className="mt-1 text-sm text-slate-600">
              Lọc theo vai trò • câu lạc bộ • khoảng thời gian
            </div> */}
          </div>
        </div>

        <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200">
          <div className="grid grid-cols-4 bg-slate-50 px-4 py-3 text-xs font-semibold text-slate-600">
            <div className="col-span-2">CLB</div>
            <div className="text-right">Thành viên</div>
            <div className="text-right">Doanh thu</div>
          </div>

          <div className="divide-y divide-slate-200 bg-white">
            {isLoading && (
              <div className="px-4 py-3 text-sm text-slate-600">Đang tải...</div>
            )}
            {isError && (
              <div className="px-4 py-3 text-sm text-red-700">
                Không tải được dữ liệu bảng điều khiển.
              </div>
            )}
            {!isLoading && !isError && filteredClubs.length === 0 && (
              <div className="px-4 py-3 text-sm text-slate-600">Chưa có dữ liệu.</div>
            )}
            {filteredClubs.map((c) => (
              <button
                key={c.clubId}
                type="button"
                className="grid w-full grid-cols-4 px-4 py-3 text-left text-sm hover:bg-slate-50"
                onClick={() => navigate(`/admin/clubs/${c.clubId}`)}
              >
                <div className="col-span-2 font-semibold text-slate-900">{c.name}</div>
                <div className="text-right text-slate-700">{formatNumber(c.members)}</div>
                <div className="text-right font-semibold text-slate-900">{formatCurrency(c.revenue)}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function StatCard({ title, value }: { title: string; value: string }) {
  return (
    <div className="lb-card p-5">
      <div className="text-xs font-medium text-slate-500">{title}</div>
      <div className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">{value}</div>
      <div className="mt-2 text-xs text-slate-500">Tự động cập nhật</div>
    </div>
  )
}

function formatNumber(v: number | undefined) {
  if (typeof v !== 'number') return '—'
  return new Intl.NumberFormat('vi-VN').format(v)
}

function formatCurrency(v: number | undefined) {
  if (typeof v !== 'number') return '—'
  return new Intl.NumberFormat('vi-VN').format(v) + ' ₫'
}
