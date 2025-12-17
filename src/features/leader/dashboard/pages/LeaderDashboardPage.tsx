 import { useMemo } from 'react'
 import { useQuery } from '@tanstack/react-query'
 import { useNavigate } from 'react-router-dom'
 import {
  apiLeaderDashboard,
  apiLeaderListEvents,
  apiLeaderListNotifications,
 } from '../../../../api/leader'

export function LeaderDashboardPage() {
  const navigate = useNavigate()

  const { data } = useQuery({
    queryKey: ['leader', 'dashboard'],
    queryFn: apiLeaderDashboard,
  })

  const eventsQuery = useQuery({
    queryKey: ['leader', 'events'],
    queryFn: apiLeaderListEvents,
  })

  const notificationsQuery = useQuery({
    queryKey: ['leader', 'notifications'],
    queryFn: apiLeaderListNotifications,
  })

  const clubName = data?.club?.name
  const stats = data?.stats

  const upcomingEvents = useMemo(() => {
    const items = eventsQuery.data?.items ?? []
    const now = Date.now()
    return [...items]
      .filter((e) => {
        const t = new Date(e.startAt).getTime()
        return Number.isFinite(t) && t >= now
      })
      .sort((a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime())
      .slice(0, 6)
  }, [eventsQuery.data?.items])

  const latestNotifications = useMemo(() => {
    const items = notificationsQuery.data?.items ?? []
    return [...items].slice(0, 4)
  }, [notificationsQuery.data?.items])

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-600">
            Quản lý
          </div>

          <div className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900">
            {clubName ? `Dashboard • ${clubName}` : 'Dashboard CLB'}
          </div>
          <div className="mt-1 text-sm text-slate-600">
            Tổng quan hoạt động câu lạc bộ của bạn
          </div>
        </div>

        <div className="w-full sm:w-[340px]">
          <input
            className="lb-input rounded-full"
            placeholder="Tìm kiếm..."
          />
        </div>
      </div>

      <div className="lb-card p-6">
        <div className="text-base font-semibold text-slate-900">Sự kiện sắp diễn ra</div>
        <div className="mt-1 text-sm text-slate-600">
          Lịch sự kiện và nhắc nhở cho CLB
        </div>

        <div className="mt-4 grid gap-3">
          {eventsQuery.isLoading && <div className="lb-card-muted p-4 text-sm text-slate-600">Đang tải...</div>}
          {eventsQuery.isError && <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">Không tải được sự kiện.</div>}
          {!eventsQuery.isLoading && !eventsQuery.isError && upcomingEvents.length === 0 && (
            <div className="lb-card-muted p-4 text-sm text-slate-600">Chưa có sự kiện sắp tới.</div>
          )}

          {upcomingEvents.map((e) => (
            <div key={e.id} className="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold text-slate-900">{e.title}</div>
                <div className="mt-1 text-sm text-slate-600">
                  {formatDateTime(e.startAt)} → {formatDateTime(e.endAt)}
                </div>
              </div>

              <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                  {e.isPaid ? `Có phí • ${formatCurrency(e.price)}` : 'Miễn phí'}
                </span>
                <button
                  type="button"
                  className="lb-btn-outline px-3 py-1.5 text-xs"
                  onClick={() => navigate(`/leader/events/${e.id}/checkin`)}
                >
                  Check-in
                </button>
                <button type="button" className="lb-btn-outline px-3 py-1.5 text-xs" onClick={() => navigate('/leader/events/create')}>
                  Tạo mới
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="lb-card p-6">
          <div className="text-base font-semibold text-slate-900">Báo cáo</div>
          <div className="mt-1 text-sm text-slate-600">Theo dõi nhanh và truy cập các chức năng quản lý</div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="text-xs font-semibold text-slate-500">Thành viên đang hoạt động</div>
              <div className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">{formatNumber(stats?.membersActive)}</div>
              <button type="button" className="mt-3 w-full lb-btn-outline" onClick={() => navigate('/leader/club')}>
                Quản lý CLB
              </button>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="text-xs font-semibold text-slate-500">Yêu cầu chờ duyệt</div>
              <div className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">{formatNumber(stats?.membersPending)}</div>
              <button type="button" className="mt-3 w-full lb-btn lb-btn-primary" onClick={() => navigate('/leader/membership-requests')}>
                Duyệt yêu cầu
              </button>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:col-span-2">
              <div className="text-xs font-semibold text-slate-500">Báo cáo thành viên</div>
              <div className="mt-2 text-sm text-slate-700">
                Xem số lần bị report và chi tiết report (text + ảnh)
              </div>
              <button type="button" className="mt-3 w-full lb-btn-outline" onClick={() => navigate('/leader/reports')}>
                Mở trang báo cáo
              </button>
            </div>
          </div>
        </div>

        <div className="lb-card p-6">
          <div className="text-base font-semibold text-slate-900">Thông báo</div>
          <div className="mt-1 text-sm text-slate-600">Tạo/Sửa/Xóa, ghim</div>

          <div className="mt-4 grid gap-3">
            {notificationsQuery.isLoading && <div className="lb-card-muted p-4 text-sm text-slate-600">Đang tải...</div>}
            {notificationsQuery.isError && <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">Không tải được thông báo.</div>}
            {!notificationsQuery.isLoading && !notificationsQuery.isError && latestNotifications.length === 0 && (
              <div className="lb-card-muted p-4 text-sm text-slate-600">Chưa có thông báo.</div>
            )}

            {latestNotifications.map((n) => (
              <div key={n.id} className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      {n.isPinned && <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white">GHIM</span>}
                      <div className="truncate text-sm font-semibold text-slate-900">{n.title}</div>
                    </div>
                    <div className="mt-2 line-clamp-2 text-sm text-slate-700">{n.content}</div>
                    <div className="mt-2 text-xs text-slate-500">{formatDateTime(n.createdAt)}</div>
                  </div>
                </div>
              </div>
            ))}

            <button type="button" className="lb-btn lb-btn-primary" onClick={() => navigate('/leader/notifications')}>
              Quản lý thông báo
            </button>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Thành viên" value={formatNumber(stats?.membersActive)} />
        <StatCard title="Yêu cầu chờ duyệt" value={formatNumber(stats?.membersPending)} />
        <StatCard title="Tổng sự kiện" value={formatNumber(stats?.events)} />
        <StatCard title="Doanh thu" value={formatCurrency(stats?.revenue)} />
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

function formatDateTime(input: string) {
  const d = new Date(input)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleString('vi-VN', { hour12: false })
}

function formatNumber(v: number | undefined) {
  if (typeof v !== 'number') return '—'
  return new Intl.NumberFormat('vi-VN').format(v)
}

function formatCurrency(v: number | undefined) {
  if (typeof v !== 'number') return '—'
  return new Intl.NumberFormat('vi-VN').format(v) + ' ₫'
}
