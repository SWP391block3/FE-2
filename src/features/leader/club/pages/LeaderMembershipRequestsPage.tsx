import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  apiLeaderApproveMembership,
  apiLeaderGetEnrollForm,
  apiLeaderMembers,
  apiLeaderRejectMembership,
} from '../../../../api/leader'

export function LeaderMembershipRequestsPage() {
  const qc = useQueryClient()

  const pendingQuery = useQuery({
    queryKey: ['leader', 'members', 'PENDING'],
    queryFn: () => apiLeaderMembers({ status: 'PENDING' }),
  })

  const enrollFormQuery = useQuery({
    queryKey: ['leader', 'enroll-form'],
    queryFn: () => apiLeaderGetEnrollForm(),
  })

  const approveMutation = useMutation({
    mutationFn: async (membershipId: string) => apiLeaderApproveMembership(membershipId),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['leader', 'members'] })
      await qc.invalidateQueries({ queryKey: ['leader', 'dashboard'] })
    },
  })

  const rejectMutation = useMutation({
    mutationFn: async (membershipId: string) => apiLeaderRejectMembership(membershipId),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['leader', 'members'] })
      await qc.invalidateQueries({ queryKey: ['leader', 'dashboard'] })
    },
  })

  const pending = pendingQuery.data?.items ?? []

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-600">
            Quản lý
          </div>
          <div className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900">Yêu cầu tham gia</div>
          <div className="mt-1 text-sm text-slate-600">
            Xem hồ sơ sinh viên và câu trả lời form đăng ký
          </div>
        </div>
      </div>

      <div className="lb-card">
        <div className="p-6">
          <div className="text-base font-semibold text-slate-900 mb-1">
            Danh sách yêu cầu đang chờ duyệt ({pending.length})
          </div>
          <div className="text-sm text-slate-600 mb-4">
            Xem thông tin cá nhân và câu trả lời của sinh viên trước khi duyệt
          </div>
          
          <PendingList
            isLoading={pendingQuery.isLoading}
            isError={pendingQuery.isError}
            items={pending}
            enrollForm={enrollFormQuery.data?.form}
            onApprove={(id) => approveMutation.mutate(id)}
            onReject={(id) => rejectMutation.mutate(id)}
            busy={approveMutation.isPending || rejectMutation.isPending}
          />
        </div>
      </div>
    </div>
  )
}

function PendingList({
  isLoading,
  isError,
  items,
  enrollForm,
  onApprove,
  onReject,
  busy,
}: {
  isLoading: boolean
  isError: boolean
  items: Array<any>
  enrollForm?: { fields: any[] }
  onApprove: (id: string) => void
  onReject: (id: string) => void
  busy: boolean
}) {
  if (isLoading) return <div>Đang tải...</div>
  if (isError) return <div className="text-red-700">Không tải được dữ liệu.</div>
  if (items.length === 0) return <div>Không có yêu cầu chờ duyệt.</div>

  const getFieldLabel = (fieldId: string) => {
    const field = enrollForm?.fields.find(f => f.id === fieldId)
    return field?.label || `Câu ${fieldId}`
  }

  return (
    <div className="space-y-4">
      {items.map((m) => (
        <div
          key={m.id}
          className="rounded-xl border border-slate-200 bg-white p-4"
        >
          {/* User Profile Section */}
          <div className="mb-4 border-b border-slate-100 pb-3">
            <div className="text-sm font-semibold text-slate-900 mb-2">Thông tin cá nhân</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
              <div>
                <span className="text-slate-600">Họ và tên:</span>
                <div className="font-medium text-slate-900">{m.user?.fullName || m.user?.email || 'Không xác định'}</div>
              </div>
              <div>
                <span className="text-slate-600">MSSV:</span>
                <div className="font-medium text-slate-900">{m.user?.studentId || '—'}</div>
              </div>
              <div>
                <span className="text-slate-600">Số điện thoại:</span>
                <div className="font-medium text-slate-900">{m.user?.phone || '—'}</div>
              </div>
              <div>
                <span className="text-slate-600">Ngành học:</span>
                <div className="font-medium text-slate-900">{m.user?.major || '—'}</div>
              </div>
              <div className="sm:col-span-2">
                <span className="text-slate-600">Email:</span>
                <div className="font-medium text-slate-900">{m.user?.email || '—'}</div>
              </div>
            </div>
          </div>

          {/* Enrollment Answers Section */}
          {m.enrollSubmission?.answers && m.enrollSubmission.answers.length > 0 && (
            <div className="mb-4">
              <div className="text-sm font-semibold text-slate-900 mb-2">Câu trả lời đăng ký</div>
              <div className="space-y-2">
                {m.enrollSubmission.answers.map((answer: any) => (
                  <div key={answer.fieldId} className="text-sm">
                    <div className="text-slate-600">{getFieldLabel(answer.fieldId)}:</div>
                    <div className="font-medium text-slate-900 bg-slate-50 p-2 rounded">
                      {Array.isArray(answer.value) ? answer.value.join(', ') : answer.value || '—'}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-2 pt-3 border-t border-slate-100">
            <button
              className="lb-btn lb-btn-primary px-4 py-2 text-sm disabled:opacity-50"
              type="button"
              disabled={busy}
              onClick={() => onApprove(m.id)}
            >
              Duyệt
            </button>
            <button
              className="lb-btn-outline px-4 py-2 text-sm disabled:opacity-50"
              type="button"
              disabled={busy}
              onClick={() => onReject(m.id)}
            >
              Từ chối
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
