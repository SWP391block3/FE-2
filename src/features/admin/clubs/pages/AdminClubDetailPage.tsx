import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { apiAdminClubDashboard, type AdminClubEventDto } from '../../../../api/admin'

export function AdminClubDetailPage() {
  const { clubId } = useParams()

  const { data, isLoading, isError } = useQuery({
    queryKey: ['admin', 'clubs', clubId, 'dashboard'],
    queryFn: () => apiAdminClubDashboard(String(clubId || '')),
    enabled: !!clubId,
  })

  const events = useMemo(() => {
    return (data?.events ?? [])
      .slice()
      .sort((a: AdminClubEventDto, b: AdminClubEventDto) =>
        (b.createdAt || '').localeCompare(a.createdAt || '')
      )
  }, [data?.events])

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-600">
            Quản trị
          </div>
          <div className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900">{data?.club?.name || 'Chi tiết CLB'}</div>
          <div className="mt-1 text-sm text-slate-600">
            <Link className="text-orange-600 hover:underline" to="/admin/dashboard">
              Quay lại Dashboard
            </Link>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard title="Thành viên (ACTIVE)" value={formatNumber(data?.stats?.members)} />
        <StatCard title="Sự kiện" value={formatNumber(data?.stats?.events)} />
        <StatCard title="Doanh thu" value={formatCurrency(data?.stats?.revenue)} />
      </div>

      <div className="lb-card p-6">
        <div className="text-base font-semibold text-slate-900">Sự kiện đã tạo</div>

        <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200">
          <div className="grid grid-cols-6 bg-slate-50 px-4 py-3 text-xs font-semibold text-slate-600">
            <div className="col-span-2">Tiêu đề</div>
            <div className="col-span-2">Thời gian</div>
            <div className="text-right">Phí</div>
            <div className="text-right">Trạng thái</div>
          </div>

          <div className="divide-y divide-slate-200 bg-white">
            {isLoading && <div className="px-4 py-3 text-sm text-slate-600">Đang tải...</div>}
            {isError && (
              <div className="px-4 py-3 text-sm text-red-700">Không tải được chi tiết CLB.</div>
            )}
            {!isLoading && !isError && events.length === 0 && (
              <div className="px-4 py-3 text-sm text-slate-600">Chưa có sự kiện.</div>
            )}
            {events.map((e: AdminClubEventDto) => (
              <div key={e.id} className="grid grid-cols-6 px-4 py-3 text-sm">
                <div className="col-span-2 font-semibold text-slate-900">{e.title}</div>
                <div className="col-span-2 text-slate-700">
                  {formatDateTime(e.startAt)} - {formatDateTime(e.endAt)}
                </div>
                <div className="text-right text-slate-700">
                  {e.isPaid ? formatCurrency(e.price) : 'Miễn phí'}
                </div>
                <div className="text-right text-slate-700">{e.isPaid ? 'Có phí' : 'Free'}</div>
              </div>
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

function formatDateTime(iso: string | undefined) {
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleString('vi-VN', { hour12: false })
}
