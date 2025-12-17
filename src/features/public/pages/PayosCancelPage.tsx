import { useNavigate } from 'react-router-dom'

export function PayosCancelPage() {
  const navigate = useNavigate()

  return (
    <div className="lb-container py-10">
      <div className="lb-card p-6">
        <div className="text-base font-semibold text-slate-900">Bạn đã hủy thanh toán</div>
        <div className="mt-2 text-sm text-slate-700">
          Bạn có thể thử lại thanh toán từ trang CLB.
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
