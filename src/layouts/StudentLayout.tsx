import { NavLink, Outlet, useLocation } from 'react-router-dom'

export function StudentLayout() {
  const location = useLocation()
  const isProfilePage = location.pathname.startsWith('/student/profile')

  return (
    <div className="lb-shell">
      <div className="min-h-full bg-slate-50">
        <div className="lb-container min-h-full py-6">
          <main className="lb-card p-6">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
              <div className="min-w-0">
                <div className="text-xs font-semibold text-orange-600">Sinh viên</div>
                <div className="truncate text-sm font-semibold text-slate-900">Khu vực sinh viên</div>
              </div>

              <nav className="flex flex-wrap gap-2 text-sm">
                {isProfilePage ? (
                  <NavLink
                    to="/"
                    className={({ isActive }) =>
                      isActive
                        ? 'lb-btn lb-btn-primary'
                        : 'lb-btn lb-btn-secondary'
                    }
                  >
                    Trang chủ
                  </NavLink>
                ) : (
                  <NavLink
                    to="/student/profile/edit"
                    className={({ isActive }) =>
                      isActive
                        ? 'lb-btn lb-btn-primary'
                        : 'lb-btn lb-btn-secondary'
                    }
                  >
                    Hồ sơ
                  </NavLink>
                )}
              </nav>
            </div>
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}
