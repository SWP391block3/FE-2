import { useEffect, useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  apiLeaderGetEnrollForm,
  apiLeaderUpdateEnrollForm,
  type LeaderEnrollFormField,
} from '../../../../api/leader'

function makeId() {
  return 'f_' + Math.random().toString(36).slice(2, 8)
}

export function LeaderEnrollFormBuilderPage() {
  const qc = useQueryClient()
  const [fields, setFields] = useState<LeaderEnrollFormField[]>([])
  const [saved, setSaved] = useState(false)

  const query = useQuery({
    queryKey: ['leader', 'enroll-form'],
    queryFn: apiLeaderGetEnrollForm,
  })

  useEffect(() => {
    if (!query.data) return
    setFields(
      (query.data.form.fields ?? []).map((f) => ({
        ...f,
        type: 'textarea',
        options: [],
      }))
    )
  }, [query.data])

  const saveMutation = useMutation({
    mutationFn: async () =>
      apiLeaderUpdateEnrollForm({
        fields: fields.map((f) => ({ ...f, type: 'textarea', options: [] })),
      }),
    onSuccess: async () => {
      setSaved(true)
      await qc.invalidateQueries({ queryKey: ['leader', 'enroll-form'] })
      await qc.invalidateQueries({ queryKey: ['student', 'enroll-form'] })
      window.setTimeout(() => setSaved(false), 2000)
    },
  })

  const canSave = useMemo(() => {
    const ids = new Set<string>()
    for (const f of fields) {
      if (!f.id.trim() || !f.label.trim()) return false
      if (ids.has(f.id)) return false
      ids.add(f.id)
    }
    return true
  }, [fields])

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-600">Biểu mẫu</div>
          <div className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900">Form đăng ký CLB</div>
          <div className="mt-1 text-sm text-slate-600">Tùy chỉnh câu hỏi khi sinh viên đăng ký</div>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            className="lb-btn-outline"
            type="button"
            onClick={() =>
              setFields((prev) => [
                ...prev,
                { id: makeId(), label: '', type: 'textarea', required: false, options: [] },
              ])
            }
          >
            Thêm câu hỏi
          </button>
          <button
            className="lb-btn lb-btn-primary disabled:opacity-50"
            type="button"
            disabled={!canSave || saveMutation.isPending}
            onClick={() => saveMutation.mutate()}
          >
            {saveMutation.isPending ? 'Đang lưu...' : 'Lưu thay đổi'}
          </button>
          {saved && <div className="self-center text-sm font-semibold text-emerald-700">Đã lưu</div>}
        </div>
      </div>

      <div className="lb-card p-6">
        <div className="text-base font-semibold text-slate-900">Danh sách câu hỏi</div>
        <div className="mt-1 text-sm text-slate-600">Thêm/xóa câu hỏi và chọn bắt buộc (nếu cần)</div>

        <div className="mt-4 grid gap-3">
          {query.isLoading && <div className="lb-card-muted p-4 text-sm text-slate-600">Đang tải...</div>}
          {query.isError && <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">Không tải được form.</div>}

          {!query.isLoading && !query.isError && fields.length === 0 && (
            <div className="lb-card-muted p-4 text-sm text-slate-600">Chưa có câu hỏi. Hãy thêm câu hỏi.</div>
          )}

          {fields.map((f, idx) => (
            <div key={f.id} className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div className="grid flex-1 gap-4 md:grid-cols-2">
                  <div className="space-y-1.5">
                    <label className="lb-label">{`Câu ${idx + 1}`}</label>
                    <textarea
                      className="lb-input min-h-[90px]"
                      value={f.label}
                      onChange={(e) =>
                        setFields((prev) =>
                          prev.map((x) => (x.id === f.id ? { ...x, label: e.target.value } : x))
                        )
                      }
                      placeholder="Nhập câu hỏi..."
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="lb-label">Bắt buộc</label>
                    <label className="flex items-center gap-2 text-sm text-slate-700">
                      <input
                        type="checkbox"
                        checked={!!f.required}
                        onChange={(e) =>
                          setFields((prev) =>
                            prev.map((x) => (x.id === f.id ? { ...x, required: e.target.checked } : x))
                          )
                        }
                      />
                      <span>Bắt buộc</span>
                    </label>
                  </div>
                </div>

                <div className="flex shrink-0 gap-2">
                  <button
                    type="button"
                    className="lb-btn-outline px-3 py-1.5 text-xs"
                    onClick={() => setFields((prev) => prev.filter((x) => x.id !== f.id))}
                  >
                    Xóa
                  </button>
                  <div className="text-xs text-slate-500">#{idx + 1}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {saveMutation.isError && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">Lưu thất bại.</div>
        )}
      </div>
    </div>
  )
}
