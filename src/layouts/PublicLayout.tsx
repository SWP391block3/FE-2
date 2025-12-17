import { Outlet, useNavigate } from 'react-router-dom'

export function PublicLayout() {
  const navigate = useNavigate()

  return (
    <div className="min-h-full bg-slate-50">
      <div className="mx-auto flex min-h-full w-full max-w-6xl items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="mb-5 flex flex-col items-center gap-3 text-center">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-pink-500 text-sm font-bold text-white shadow-[0_20px_40px_-25px_rgba(249,115,22,0.9)]">
              FC
            </div>
            <div>
              <div className="text-lg font-semibold tracking-tight text-slate-900">FPTClub</div>
              <div className="text-sm text-slate-500">Chào mừng bạn quay trở lại!</div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_25px_60px_-40px_rgba(0,0,0,0.35)]">
            <Outlet />
          </div>

          <div className="mt-4 flex justify-center">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              ← Quay lại trang chủ
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
