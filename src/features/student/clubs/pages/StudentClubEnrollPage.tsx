 import { useState } from 'react'
 import { useNavigate, useParams } from 'react-router-dom'
 import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
 import {
   apiStudentGetEnrollForm,
   apiStudentSubmitEnroll,
   type EnrollFormField,
 } from '../../../../api/student'

export function StudentClubEnrollPage() {
  const navigate = useNavigate()
  const { clubId } = useParams()
  const qc = useQueryClient()
  const [result, setResult] = useState<string | null>(null)
  const [values, setValues] = useState<Record<string, any>>({})

  const formQuery = useQuery({
    queryKey: ['student', 'enroll-form', clubId],
    queryFn: async () => {
      if (!clubId) throw new Error('Missing clubId')
      return apiStudentGetEnrollForm(clubId)
    },
    enabled: !!clubId,
  })

  const submitMutation = useMutation({
    mutationFn: async () => {
      if (!clubId) throw new Error('Missing clubId')

      const fields = formQuery.data?.form.fields ?? []
      const answers = fields.map((f) => ({ fieldId: f.id, value: values[f.id] }))
      return apiStudentSubmitEnroll(clubId, { answers })
    },
    onSuccess: async (data) => {
      setResult(`Trạng thái: ${formatMembershipStatus(String(data.membership.status))}`)
      await qc.invalidateQueries({ queryKey: ['student', 'clubs'] })
      await qc.invalidateQueries({ queryKey: ['student', 'memberships'] })
    },
  })

  const fields = formQuery.data?.form.fields ?? []
  const clubName = formQuery.data?.club?.name
  const canSubmit =
    !!clubId &&
    !formQuery.isLoading &&
    !formQuery.isError &&
    fields.every((f) => (f.required ? isAnswered(values[f.id]) : true))

  return (
    <div className="space-y-6">
      <div>
        <div className="text-2xl font-extrabold tracking-tight text-slate-900">Câu hỏi tham gia</div>
        <div className="mt-1 text-sm text-slate-600">{clubName ? `CLB: ${clubName}` : 'Vui lòng trả lời các câu hỏi bên dưới'}</div>
      </div>

      <div className="lb-card p-5">
        <div className="space-y-3">
          {formQuery.isLoading && <div className="lb-card-muted p-4 text-sm text-slate-600">Đang tải...</div>}
          {formQuery.isError && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">Không tải được câu hỏi.</div>
          )}

          {!formQuery.isLoading && !formQuery.isError && fields.length === 0 && (
            <div className="lb-card-muted p-4 text-sm text-slate-600">CLB chưa thiết lập câu hỏi.</div>
          )}

          {!formQuery.isLoading && !formQuery.isError && fields.length > 0 && (
            <div className="grid gap-4">
              {fields.map((f) => (
                <DynamicField
                  key={f.id}
                  field={f}
                  value={values[f.id]}
                  onChange={(v) => setValues((prev) => ({ ...prev, [f.id]: v }))}
                />
              ))}
            </div>
          )}
        </div>

        {result && (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
            {result}
          </div>
        )}
        {submitMutation.isError && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">Gửi đăng ký thất bại.</div>
        )}

        <div className="mt-4 flex items-center gap-3">
          <button
            className="lb-btn lb-btn-primary"
            disabled={!canSubmit || submitMutation.isPending}
            type="button"
            onClick={() => submitMutation.mutate()}
          >
            {submitMutation.isPending ? 'Đang gửi...' : 'Gửi đăng ký'}
          </button>
          <button
            className="lb-btn-outline"
            type="button"
            onClick={() => navigate(-1)}
          >
            Quay lại
          </button>
        </div>
      </div>
    </div>
  )
}

function DynamicField({
  field,
  value,
  onChange,
}: {
  field: EnrollFormField
  value: any
  onChange: (v: any) => void
}) {
  const label = (
    <div className="flex items-center gap-2">
      <span>{field.label}</span>
      {field.required && (
        <span className="rounded-full border border-orange-500/40 bg-orange-500/10 px-2 py-0.5 text-xs text-orange-200">
          *
        </span>
      )}
    </div>
  )

  if (field.type === 'textarea') {
    return (
      <div className="space-y-1.5">
        <label className="lb-label">{label}</label>
        <textarea
          className="lb-input min-h-[90px]"
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
    )
  }

  if (field.type === 'select') {
    return (
      <div className="space-y-1.5">
        <label className="lb-label">{label}</label>
        <select className="lb-input" value={value ?? ''} onChange={(e) => onChange(e.target.value)}>
          <option value="">Chọn...</option>
          {field.options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      </div>
    )
  }

  if (field.type === 'radio') {
    return (
      <div className="space-y-2">
        <div className="lb-label">{label}</div>
        <div className="grid gap-2">
          {field.options.map((opt) => (
            <label key={opt} className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="radio"
                name={field.id}
                checked={value === opt}
                onChange={() => onChange(opt)}
              />
              <span>{opt}</span>
            </label>
          ))}
        </div>
      </div>
    )
  }

  if (field.type === 'checkbox') {
    const current: string[] = Array.isArray(value) ? value : []
    return (
      <div className="space-y-2">
        <div className="lb-label">{label}</div>
        <div className="grid gap-2">
          {field.options.map((opt) => {
            const checked = current.includes(opt)
            return (
              <label key={opt} className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(e) => {
                    if (e.target.checked) onChange([...current, opt])
                    else onChange(current.filter((x) => x !== opt))
                  }}
                />
                <span>{opt}</span>
              </label>
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-1.5">
      <label className="lb-label">{label}</label>
      <input className="lb-input" value={value ?? ''} onChange={(e) => onChange(e.target.value)} />
    </div>
  )
}

function formatMembershipStatus(status: string) {
  if (status === 'PENDING') return 'Chờ duyệt'
  if (status === 'ACTIVE') return 'Đã duyệt'
  if (status === 'REJECTED') return 'Bị từ chối'
  if (status === 'LEFT') return 'Đã rời'
  return status
}

function isAnswered(v: any) {
  if (v == null) return false
  if (Array.isArray(v)) return v.length > 0
  if (typeof v === 'string') return v.trim().length > 0
  return true
}
