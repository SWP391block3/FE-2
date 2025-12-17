import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  apiLeaderReportSummary,
  apiLeaderReports,
  type LeaderReportDetailDto,
  type LeaderReportSummaryItem,
} from '../../../../api/leader'

export function LeaderReportsPage() {
  const [q, setQ] = useState('')
  const [selectedUserId, setSelectedUserId] = useState<string>('')

  const summaryQuery = useQuery({
    queryKey: ['leader', 'reports', 'summary'],
    queryFn: apiLeaderReportSummary,
  })

  const detailQuery = useQuery({
    queryKey: ['leader', 'reports', 'detail', selectedUserId],
    queryFn: async () => {
      if (!selectedUserId) throw new Error('Missing reportedUserId')
      return apiLeaderReports(selectedUserId)
    },
    enabled: !!selectedUserId,
  })

  const items: LeaderReportSummaryItem[] = summaryQuery.data?.items ?? []

  const filtered = useMemo(() => {
    const qq = q.trim().toLowerCase()
    return items.filter((it: LeaderReportSummaryItem) => {
      if (!qq) return true
      const name = (it.reportedUser.fullName || '').toLowerCase()
      const email = (it.reportedUser.email || '').toLowerCase()
      const sid = (it.reportedUser.studentId || '').toLowerCase()
      return name.includes(qq) || email.includes(qq) || sid.includes(qq)
    })
  }, [items, q])

  const selected = useMemo(() => {
    return items.find((x: LeaderReportSummaryItem) => x.reportedUser.id === selectedUserId) || null
  }, [items, selectedUserId])

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-600">
            Báo cáo
          </div>
          <div className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900">Báo cáo thành viên</div>
          <div className="mt-1 text-sm text-slate-600">Xem số lần bị report và chi tiết report (text + ảnh)</div>
        </div>

        <div className="w-full sm:w-[380px]">
          <input
            className="lb-input rounded-full"
            placeholder="Tìm theo tên / email / MSSV..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="lb-card p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-base font-semibold text-slate-900">Tổng hợp</div>
              <div className="mt-1 text-sm text-slate-600">Click 1 thành viên để xem chi tiết</div>
            </div>
            <div className="text-xs font-semibold text-slate-500">
              {items.length} thành viên có report
            </div>
          </div>

          <div className="mt-4">
            {summaryQuery.isLoading && <div className="lb-card-muted p-4 text-sm text-slate-600">Đang tải...</div>}
            {summaryQuery.isError && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">Không tải được report.</div>
            )}

            {!summaryQuery.isLoading && !summaryQuery.isError && filtered.length === 0 && (
              <div className="lb-card-muted p-4 text-sm text-slate-600">Chưa có report.</div>
            )}

            {!summaryQuery.isLoading && !summaryQuery.isError && filtered.length > 0 && (
              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
                <table className="min-w-[820px] w-full text-sm">
                  <thead className="bg-slate-50 text-left text-xs font-semibold text-slate-600">
                    <tr>
                      <th className="px-4 py-3">Thành viên</th>
                      <th className="px-4 py-3">MSSV</th>
                      <th className="px-4 py-3">Số report</th>
                      <th className="px-4 py-3">Mới nhất</th>
                      <th className="px-4 py-3 text-right">Xem</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filtered.map((it) => (
                      <SummaryRow
                        key={it.reportedUser.id}
                        item={it}
                        selected={it.reportedUser.id === selectedUserId}
                        onSelect={() => setSelectedUserId(it.reportedUser.id)}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        <div className="lb-card p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-base font-semibold text-slate-900">Chi tiết</div>
              <div className="mt-1 text-sm text-slate-600">{selected ? selected.reportedUser.fullName || selected.reportedUser.email : 'Chọn 1 thành viên'}</div>
            </div>
            {selected ? (
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                {selected.reportCount} reports
              </span>
            ) : null}
          </div>

          <div className="mt-4 space-y-3">
            {!selectedUserId && <div className="lb-card-muted p-4 text-sm text-slate-600">Chưa chọn thành viên.</div>}

            {detailQuery.isLoading && selectedUserId && (
              <div className="lb-card-muted p-4 text-sm text-slate-600">Đang tải chi tiết...</div>
            )}
            {detailQuery.isError && selectedUserId && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">Không tải được chi tiết.</div>
            )}

            {!detailQuery.isLoading && !detailQuery.isError && selectedUserId && (
              <div className="space-y-3">
                {(detailQuery.data?.items ?? []).length === 0 && (
                  <div className="lb-card-muted p-4 text-sm text-slate-600">Không có report chi tiết.</div>
                )}

                {(detailQuery.data?.items ?? []).map((r) => (
                  <ReportCard key={r.id} item={r} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function SummaryRow({
  item,
  selected,
  onSelect,
}: {
  item: LeaderReportSummaryItem
  selected: boolean
  onSelect: () => void
}) {
  const u = item.reportedUser
  const name = u.fullName || u.email || '—'

  return (
    <tr className={selected ? 'bg-slate-50' : 'hover:bg-slate-50'}>
      <td className="px-4 py-3">
        <div className="font-semibold text-slate-900">{name}</div>
        <div className="text-xs text-slate-500">{u.email || '—'}</div>
      </td>
      <td className="px-4 py-3 text-slate-700">{u.studentId || '—'}</td>
      <td className="px-4 py-3">
        <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700">{item.reportCount}</span>
      </td>
      <td className="px-4 py-3 text-slate-700">{item.lastAt ? formatDateTime(item.lastAt) : '—'}</td>
      <td className="px-4 py-3 text-right">
        <button type="button" className={selected ? 'lb-btn lb-btn-primary' : 'lb-btn-outline'} onClick={onSelect}>
          {selected ? 'Đang xem' : 'Xem'}
        </button>
      </td>
    </tr>
  )
}

function ReportCard({ item }: { item: LeaderReportDetailDto }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xs font-semibold text-slate-500">Người report</div>
          <div className="mt-1 truncate text-sm font-semibold text-slate-900">
            {item.reporterUser?.fullName || item.reporterUser?.email || '—'}
          </div>
          <div className="mt-1 text-xs text-slate-500">{item.createdAt ? formatDateTime(item.createdAt) : ''}</div>
        </div>
      </div>

      <div className="mt-3 rounded-xl bg-slate-50 p-3 text-sm text-slate-800 whitespace-pre-wrap">
        {item.text}
      </div>

      {!!item.images?.length && (
        <div className="mt-3 grid grid-cols-2 gap-2">
          {item.images.slice(0, 6).map((src: string, idx: number) => (
            <a key={idx} href={src} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-xl border border-slate-200 bg-white">
              <img src={src} alt="report" className="h-32 w-full object-cover" />
            </a>
          ))}
        </div>
      )}
    </div>
  )
}

function formatDateTime(iso: string) {
  try {
    const d = new Date(iso)
    return d.toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short', hour12: false })
  } catch {
    return iso
  }
}
