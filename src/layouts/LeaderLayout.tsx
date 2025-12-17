import { NavLink, Outlet } from 'react-router-dom'

export function LeaderLayout() {
  return (
    <div className="lb-shell">
      <div className="relative min-h-screen bg-slate-50">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[240px] bg-gradient-to-r from-orange-100 via-pink-50 to-transparent" />

        <div className="lb-container relative min-h-screen py-6">
          <main className="lb-card min-w-0 p-5 md:p-6">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
              <div className="min-w-0">
                <div className="text-xs font-semibold text-orange-600">Quản lý</div>
                <div className="truncate text-sm font-semibold text-slate-900">Quản lý câu lạc bộ</div>
              </div>

              <nav className="flex flex-wrap gap-2 text-sm">
                <NavLink
                  to="/leader/dashboard"
                  className={({ isActive }) =>
                    isActive
                      ? 'lb-btn lb-btn-primary'
                      : 'lb-btn lb-btn-secondary'
                  }
                >
                  Dashboard
                </NavLink>
                <NavLink
                  to="/leader/club"
                  end
                  className={({ isActive }) =>
                    isActive
                      ? 'lb-btn lb-btn-primary'
                      : 'lb-btn lb-btn-secondary'
                  }
                >
                  Thành viên
                </NavLink>
                <NavLink
                  to="/leader/club/enroll-form"
                  className={({ isActive }) =>
                    isActive
                      ? 'lb-btn lb-btn-primary'
                      : 'lb-btn lb-btn-secondary'
                  }
                >
                  Form đăng ký
                </NavLink>
                <NavLink
                  to="/leader/notifications"
                  className={({ isActive }) =>
                    isActive
                      ? 'lb-btn lb-btn-primary'
                      : 'lb-btn lb-btn-secondary'
                  }
                >
                  Thông báo
                </NavLink>
                <NavLink
                  to="/leader/events"
                  className={({ isActive }) =>
                    isActive
                      ? 'lb-btn lb-btn-primary'
                      : 'lb-btn lb-btn-secondary'
                  }
                >
                  Sự kiện
                </NavLink>
                <NavLink
                  to="/leader/reports"
                  className={({ isActive }) =>
                    isActive
                      ? 'lb-btn lb-btn-primary'
                      : 'lb-btn lb-btn-secondary'
                  }
                >
                  Báo cáo
                </NavLink>
              </nav>
            </div>
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}
