import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { apiLeaderCreateEvent } from '../../../../api/leader'

export function LeaderEventCreatePage() {
  const qc = useQueryClient()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [location, setLocation] = useState('')
  const [startAt, setStartAt] = useState('')
  const [endAt, setEndAt] = useState('')
  const [isPaid, setIsPaid] = useState(false)
  const [priceInput, setPriceInput] = useState('')
  const [minParticipantsInput, setMinParticipantsInput] = useState('')

  const priceDigits = (priceInput || '').replace(/\D/g, '')
  const normalizedPriceDigits = priceDigits.replace(/^0+(\d)/, '$1')
  const price = normalizedPriceDigits ? Number(normalizedPriceDigits) : 0
  const isPriceValid = !isPaid || (Number.isFinite(price) && Number.isInteger(price) && price >= 0)

  const minDigits = (minParticipantsInput || '').replace(/\D/g, '')
  const normalizedMinDigits = minDigits.replace(/^0+(\d)/, '$1')
  const minParticipants = normalizedMinDigits ? Number(normalizedMinDigits) : 0

  const createMutation = useMutation({
    mutationFn: async () =>
      apiLeaderCreateEvent({
        title: title.trim(),
        description: description.trim() || undefined,
        location: location.trim() || undefined,
        startAt,
        endAt,
        isPaid,
        price: isPaid ? price : 0,
        minParticipants: isPaid ? minParticipants : 0,
      }),
    onSuccess: async () => {
      setTitle('')
      setDescription('')
      setLocation('')
      setStartAt('')
      setEndAt('')
      setIsPaid(false)
      setPriceInput('')
      setMinParticipantsInput('')
      await qc.invalidateQueries({ queryKey: ['leader', 'events'] })
      await qc.invalidateQueries({ queryKey: ['leader', 'dashboard'] })
    },
  })

  const canSubmit = title.trim().length > 0 && startAt.length > 0 && endAt.length > 0 && isPriceValid

  return (
    <div className="space-y-6">
      <div>
        <div className="inline-flex rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-600">
          Sự kiện
        </div>
        <div className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900">Tạo sự kiện</div>
        <div className="mt-1 text-sm text-slate-600">
          Cấu hình loại sự kiện, thời gian và điều kiện
        </div>
      </div>

      <div className="lb-card p-6">
        <div className="text-base font-semibold text-slate-900">Thiết lập</div>
        <div className="mt-1 text-sm text-slate-600">Miễn phí / Có phí • Lặp • Giới hạn</div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <label className="lb-label">Tên sự kiện</label>
            <input
              className="lb-input"
              placeholder="VD: Workshop React"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <label className="lb-label">Loại</label>
            <select className="lb-input" value={isPaid ? 'PAID' : 'FREE'} onChange={(e) => setIsPaid(e.target.value === 'PAID')}>
              <option value="FREE">Miễn phí</option>
              <option value="PAID">Có phí</option>
            </select>
          </div>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <label className="lb-label">Bắt đầu</label>
            <input className="lb-input" type="datetime-local" value={startAt} onChange={(e) => setStartAt(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <label className="lb-label">Kết thúc</label>
            <input className="lb-input" type="datetime-local" value={endAt} onChange={(e) => setEndAt(e.target.value)} />
          </div>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <label className="lb-label">Giá (nếu có phí)</label>
            <input
              className="lb-input"
              type="text"
              inputMode="numeric"
              value={priceInput}
              onChange={(e) => {
                const digitsOnly = (e.target.value || '').replace(/\D/g, '')
                const normalized = digitsOnly.replace(/^0+(\d)/, '$1')
                setPriceInput(normalized)
              }}
              disabled={!isPaid}
            />
            {isPaid && <div className="text-xs text-slate-500">{`${price.toLocaleString('vi-VN')}đ`}</div>}
          </div>
          <div className="space-y-1.5">
            <label className="lb-label">Số lượng tối thiểu (nếu có phí)</label>
            <input
              className="lb-input"
              type="text"
              inputMode="numeric"
              value={minParticipantsInput}
              onChange={(e) => {
                const digitsOnly = (e.target.value || '').replace(/\D/g, '')
                const normalized = digitsOnly.replace(/^0+(\d)/, '$1')
                setMinParticipantsInput(normalized)
              }}
              disabled={!isPaid}
            />
          </div>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <label className="lb-label">Mô tả</label>
            <input className="lb-input" value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="space-y-1.5 md:col-span-2">
            <label className="lb-label">Địa điểm</label>
            <input
              className="lb-input"
              placeholder="VD: Hội trường A101 / Online (Zoom)"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>
        </div>

        {/* <div className="mt-4 lb-card-muted p-4 text-sm text-slate-600">
          (Sắp có) Lặp theo tuần + giới hạn số lượng + tự động mở đăng ký
        </div> */}

        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
          <button
            className="lb-btn lb-btn-primary disabled:opacity-50"
            type="button"
            disabled={!canSubmit || createMutation.isPending}
            onClick={() => createMutation.mutate()}
          >
            {createMutation.isPending ? 'Đang tạo...' : 'Tạo'}
          </button>
          <button
            className="lb-btn-outline"
            type="button"
            onClick={() => {
              setTitle('')
              setDescription('')
              setLocation('')
              setStartAt('')
              setEndAt('')
              setIsPaid(false)
              setPriceInput('')
              setMinParticipantsInput('')
            }}
          >
            Hủy
          </button>
        </div>

        {createMutation.isSuccess && (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
            Tạo sự kiện thành công.
          </div>
        )}

        {createMutation.isError && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            Tạo sự kiện thất bại.
          </div>
        )}
      </div>
    </div>
  )
}
