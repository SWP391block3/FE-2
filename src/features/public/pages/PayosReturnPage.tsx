import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'

export function PayosReturnPage() {
  const navigate = useNavigate()
  const qc = useQueryClient()

  useEffect(() => {
    qc.invalidateQueries({ queryKey: ['student', 'club-events'] })
    qc.invalidateQueries({ queryKey: ['student', 'memberships'] })
  }, [qc])

  return (
    <div className="lb-container py-10">
      <div className="lb-card p-6">
        <div className="text-base font-semibold text-slate-900">Thanh toán thành công</div>
        <div className="mt-2 text-sm text-slate-700">
          Bạn có thể quay lại CLB để thấy trạng thái đăng ký được cập nhật.
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className="lb-btn lb-btn-primary" onClick={() => navigate('/my-clubs')}
          >
            Về CLB của tôi
          </button>
        </div>
      </div>
    </div>
  )
}
