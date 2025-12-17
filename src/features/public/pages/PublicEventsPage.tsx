import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiPublicListEvents, type PublicEventItem } from '../../../api/public'

export function PublicEventsPage() {
  const navigate = useNavigate()
  const query = useQuery({
    queryKey: ['public', 'events'],
    queryFn: () => apiPublicListEvents({ limit: 30 }),
  })

  const items = useMemo(() => query.data?.items ?? [], [query.data])

  return (
    <div className="lb-shell">
      <div className="lb-container py-16">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Sự kiện</h1>
          <p className="mt-1 text-sm text-slate-600">Danh sách sự kiện nổi bật từ các câu lạc bộ</p>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {query.isLoading && (
            <div className="md:col-span-3 lb-card-muted p-6 text-sm text-slate-600">Đang tải...</div>
          )}
          {query.isError && (
            <div className="md:col-span-3 rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
              Không tải được danh sách sự kiện.
            </div>
          )}
          {!query.isLoading && !query.isError && items.length === 0 && (
            <div className="md:col-span-3 lb-card-muted p-8 text-center text-sm text-slate-600">Chưa có sự kiện.</div>
          )}

          {items.map((e) => (
            <EventCard key={e.id} item={e} onOpen={() => navigate(`/events/${e.id}`)} />
          ))}
        </div>
      </div>
    </div>
  )
}

function EventCard({ item, onOpen }: { item: PublicEventItem; onOpen: () => void }) {
  const badge = item.isPaid ? 'Có phí' : 'Miễn phí'
  const start = new Date(item.startAt)
  const when = isNaN(start.getTime()) ? 'Thời gian' : start.toLocaleString('vi-VN', { hour12: false })

  return (
    <div className="lb-card p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-base font-semibold text-slate-900">{item.title}</div>
          <div className="mt-1 text-sm text-slate-600">
            {item.club?.name ? `${item.club.name} • ${when}` : when}
          </div>
        </div>
        <span className="inline-flex whitespace-nowrap rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white">
          {badge}
        </span>
      </div>
      <button
        type="button"
        className="mt-4 w-full lb-btn-outline"
        onClick={onOpen}
      >
        Xem chi tiết
      </button>
    </div>
  )
}
