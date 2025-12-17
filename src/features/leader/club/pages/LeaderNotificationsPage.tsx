import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  apiLeaderCreateNotification,
  apiLeaderDeleteNotification,
  apiLeaderListNotifications,
  apiLeaderUpdateNotification,
} from '../../../../api/leader'

export function LeaderNotificationsPage() {
  const qc = useQueryClient()
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [isPinned, setIsPinned] = useState(false)

  const query = useQuery({
    queryKey: ['leader', 'notifications'],
    queryFn: apiLeaderListNotifications,
  })

  const items = useMemo(() => query.data?.items ?? [], [query.data?.items])

  const createMutation = useMutation({
    mutationFn: async () =>
      apiLeaderCreateNotification({
        title: title.trim(),
        content: content.trim(),
        isPinned,
      }),
    onSuccess: async () => {
      setTitle('')
      setContent('')
      setIsPinned(false)
      await qc.invalidateQueries({ queryKey: ['leader', 'notifications'] })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => apiLeaderDeleteNotification(id),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['leader', 'notifications'] })
      await qc.invalidateQueries({ queryKey: ['student', 'club-notifications'] })
    },
  })

  const togglePinMutation = useMutation({
    mutationFn: async (params: { id: string; isPinned: boolean }) =>
      apiLeaderUpdateNotification(params.id, { isPinned: params.isPinned }),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['leader', 'notifications'] })
      await qc.invalidateQueries({ queryKey: ['student', 'club-notifications'] })
    },
  })

  const canCreate = title.trim().length > 0 && content.trim().length > 0

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-600">
            Thông báo
          </div>
          <div className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900">Thông báo CLB</div>
          <div className="mt-1 text-sm text-slate-600">Tạo, ghim và quản lý thông báo cho thành viên</div>
        </div>
      </div>

      <div className="lb-card p-6">
        <div className="text-base font-semibold text-slate-900">Tạo thông báo</div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <label className="lb-label">Tiêu đề</label>
            <input className="lb-input" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <label className="lb-label">Ghim</label>
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" checked={isPinned} onChange={(e) => setIsPinned(e.target.checked)} />
              <span>Ghim thông báo lên đầu</span>
            </label>
          </div>
        </div>
        <div className="mt-4 space-y-1.5">
          <label className="lb-label">Nội dung</label>
          <textarea
            className="lb-input min-h-[120px]"
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="button"
            className="lb-btn lb-btn-primary disabled:opacity-50"
            disabled={!canCreate || createMutation.isPending}
            onClick={() => createMutation.mutate()}
          >
            {createMutation.isPending ? 'Đang tạo...' : 'Tạo thông báo'}
          </button>
        </div>

        {createMutation.isError && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            Tạo thông báo thất bại.
          </div>
        )}
      </div>

      <div className="lb-card p-6">
        <div className="text-base font-semibold text-slate-900">Danh sách</div>
        <div className="mt-1 text-sm text-slate-600">Thông báo đã ghim sẽ hiển thị trước</div>

        <div className="mt-4 grid gap-3">
          {query.isLoading && <div className="lb-card-muted p-4 text-sm text-slate-600">Đang tải...</div>}
          {query.isError && <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">Không tải được thông báo.</div>}
          {!query.isLoading && !query.isError && items.length === 0 && (
            <div className="lb-card-muted p-4 text-sm text-slate-600">Chưa có thông báo.</div>
          )}

          {items.map((n) => (
            <div key={n.id} className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    {n.isPinned && (
                      <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white">GHIM</span>
                    )}
                    <div className="truncate text-sm font-semibold text-slate-900">{n.title}</div>
                  </div>
                  <div className="mt-2 whitespace-pre-wrap text-sm text-slate-700">{n.content}</div>
                  <div className="mt-2 text-xs text-slate-500">
                    {new Date(n.createdAt).toLocaleString('vi-VN', { hour12: false })}
                  </div>
                </div>

                <div className="flex shrink-0 flex-col gap-2">
                  <button
                    type="button"
                    className="lb-btn-outline px-3 py-1.5 text-xs disabled:opacity-50"
                    disabled={togglePinMutation.isPending}
                    onClick={() => togglePinMutation.mutate({ id: n.id, isPinned: !n.isPinned })}
                  >
                    {n.isPinned ? 'Bỏ ghim' : 'Ghim'}
                  </button>
                  <button
                    type="button"
                    className="lb-btn-outline px-3 py-1.5 text-xs disabled:opacity-50"
                    disabled={deleteMutation.isPending}
                    onClick={() => deleteMutation.mutate(n.id)}
                  >
                    Xóa
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
