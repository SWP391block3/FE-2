import { NavLink, Outlet } from 'react-router-dom'

export function AdminLayout() {
  return (
    <div className="lb-shell">
      <div className="relative min-h-screen bg-slate-50">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[240px] bg-gradient-to-r from-orange-100 via-pink-50 to-transparent" />

        <div className="lb-container relative min-h-screen py-6">
          <main className="lb-card min-w-0 p-5 md:p-6">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
              <div className="min-w-0">
                <div className="text-xs font-semibold text-orange-600">Quản trị</div>
                <div className="truncate text-sm font-semibold text-slate-900">Quản trị hệ thống</div>
              </div>

              <nav className="flex flex-wrap gap-2 text-sm">
                <NavLink
                  to="/admin/dashboard"
                  className={({ isActive }) =>
                    isActive
                      ? 'lb-btn lb-btn-primary'
                      : 'lb-btn lb-btn-secondary'
                  }
                >
                  Dashboard
                </NavLink>
                <NavLink
                  to="/admin/users"
                  className={({ isActive }) =>
                    isActive
                      ? 'lb-btn lb-btn-primary'
                      : 'lb-btn lb-btn-secondary'
                  }
                >
                  Người dùng
                </NavLink>
                <NavLink
                  to="/admin/clubs/create"
                  className={({ isActive }) =>
                    isActive
                      ? 'lb-btn lb-btn-primary'
                      : 'lb-btn lb-btn-secondary'
                  }
                >
                  Tạo CLB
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
