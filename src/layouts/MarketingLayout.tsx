import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { type AuthState, useAuthStore } from '../features/auth/store/authStore'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { apiStudentListMyNotifications } from '../api/student'

export function MarketingLayout() {
  const navigate = useNavigate()
  const user = useAuthStore((s: AuthState) => s.user)
  const isAuthenticated = useAuthStore((s: AuthState) => s.isAuthenticated)
  const clearSession = useAuthStore((s: AuthState) => s.clearSession)

  const [open, setOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement | null>(null)
  const notifRef = useRef<HTMLDivElement | null>(null)

  const notifQuery = useQuery({
    queryKey: ['student', 'my-notifications'],
    queryFn: apiStudentListMyNotifications,
    enabled: isAuthenticated && user?.role === 'STUDENT',
    refetchInterval: 15000,
  })

  useEffect(() => {
    if (!open && !notifOpen) return
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as Node | null
      if (!target) return
      if (menuRef.current && !menuRef.current.contains(target)) {
        setOpen(false)
      }
      if (notifRef.current && !notifRef.current.contains(target)) {
        setNotifOpen(false)
      }
    }
    document.addEventListener('mousedown', onDocClick)
    return () => document.removeEventListener('mousedown', onDocClick)
  }, [notifOpen, open])

  const accountPath = useMemo(() => {
    if (!user) return '/'
    if (user.role === 'STUDENT') return user.profileComplete ? '/' : '/profile/edit'
    if (user.role === 'LEADER') return '/leader/dashboard'
    if (user.role === 'ADMIN') return '/admin/dashboard'
    return '/'
  }, [user])

  const profilePath = useMemo(() => {
    if (!user) return '/'
    if (user.role === 'STUDENT') return '/profile/edit'
    return accountPath
  }, [accountPath, user])

  return (
    <div className="lb-shell">
      <header className="lb-header">
        <div className="lb-container flex h-16 items-center justify-between">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center gap-2 rounded-xl px-2 py-2 text-sm font-semibold tracking-wide hover:bg-slate-100"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-pink-500 text-xs font-extrabold text-white">
              FC
            </span>
            <span>FPTClub</span>
          </button>

          <nav className="lb-nav">
            <NavLink
              to="/clubs"
              className={({ isActive }) =>
                isActive ? 'lb-nav-link lb-nav-link-active' : 'lb-nav-link'
              }
            >
              Câu lạc bộ
            </NavLink>
            {isAuthenticated && user?.role === 'STUDENT' && (
              <NavLink
                to="/my-clubs"
                className={({ isActive }) =>
                  isActive ? 'lb-nav-link lb-nav-link-active' : 'lb-nav-link'
                }
              >
                CLB của tôi
              </NavLink>
            )}
            <NavLink
              to="/events"
              className={({ isActive }) =>
                isActive ? 'lb-nav-link lb-nav-link-active' : 'lb-nav-link'
              }
            >
              Sự kiện
            </NavLink>
            <NavLink
              to="/about"
              className={({ isActive }) =>
                isActive ? 'lb-nav-link lb-nav-link-active' : 'lb-nav-link'
              }
            >
              Giới thiệu
            </NavLink>
          </nav>

          {!isAuthenticated ? (
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="lb-btn lb-btn-primary"
            >
              Đăng nhập
            </button>
          ) : (
            <div className="flex items-center gap-2">
              {user?.role === 'STUDENT' && (
                <div className="relative" ref={notifRef}>
                  <button
                    type="button"
                    onClick={() => {
                      setNotifOpen((v) => !v)
                      setOpen(false)
                    }}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    aria-label="Notifications"
                  >
                    <IconBell />
                  </button>

                  {notifOpen && (
                    <div className="absolute right-0 z-50 mt-2 w-[340px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
                      <div className="flex items-center justify-between px-4 py-3">
                        <div className="text-sm font-semibold text-slate-900">Thông báo</div>
                        <button
                          type="button"
                          className="text-xs font-semibold text-slate-600 hover:text-slate-900"
                          onClick={() => notifQuery.refetch()}
                        >
                          Làm mới
                        </button>
                      </div>
                      <div className="h-px bg-slate-200" />
                      <div className="max-h-[380px] overflow-auto">
                        {notifQuery.isLoading && (
                          <div className="p-4 text-sm text-slate-600">Đang tải...</div>
                        )}
                        {notifQuery.isError && (
                          <div className="p-4 text-sm text-red-700">Không tải được thông báo.</div>
                        )}
                        {!notifQuery.isLoading && !notifQuery.isError && (notifQuery.data?.items ?? []).length === 0 && (
                          <div className="p-4 text-sm text-slate-600">Chưa có thông báo.</div>
                        )}
                        {(notifQuery.data?.items ?? []).slice(0, 30).map((n) => (
                          <div key={n.id} className="px-4 py-3 hover:bg-slate-50">
                            <div className="text-sm font-semibold text-slate-900">{n.title}</div>
                            <div className="mt-1 text-sm text-slate-700 whitespace-pre-wrap">{n.content}</div>
                            <div className="mt-2 text-xs text-slate-500">{formatDateTime(n.createdAt)}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => {
                    setOpen((v) => !v)
                    setNotifOpen(false)
                  }}
                  className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-50"
                >
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-700">
                    <IconUser />
                  </span>
                  <span className="max-w-[120px] truncate">{user?.email?.split('@')[0] || 'User'}</span>
                </button>

                {open && (
                  <div className="lb-dropdown">
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false)
                        navigate(profilePath)
                      }}
                      className="lb-dropdown-item"
                    >
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                        <IconIdCard />
                      </span>
                      <span>Hồ sơ</span>
                    </button>

                    <div className="h-px bg-slate-200" />

                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false)
                        clearSession()
                        navigate('/', { replace: true })
                      }}
                      className="lb-dropdown-item"
                    >
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                        <IconLogout />
                      </span>
                      <span>Đăng xuất</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </header>

      <main>
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-white text-slate-700">
        <div className="lb-container grid gap-8 py-10 md:grid-cols-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-orange-500 to-pink-500 text-xs font-bold text-white">
                FC
              </span>
              FPTClub
            </div>
            <div className="text-sm text-slate-600">
              Nền tảng quản lý và kết nối các câu lạc bộ sinh viên.
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-sm font-semibold text-slate-900">KHÁM PHÁ</div>
            <div className="text-sm text-slate-600">Danh sách CLB</div>
            <div className="text-sm text-slate-600">Sự kiện</div>
            <div className="text-sm text-slate-600">Về chúng tôi</div>
          </div>

          <div className="space-y-2">
            <div className="text-sm font-semibold text-slate-900">SINH VIÊN</div>
            <div className="text-sm text-slate-600">CLB của tôi</div>
            <div className="text-sm text-slate-600">Thông tin cá nhân</div>
            <div className="text-sm text-slate-600">Đăng nhập</div>
          </div>

          <div className="space-y-2">
            <div className="text-sm font-semibold text-slate-900">LIÊN HỆ</div>
            <div className="text-sm text-slate-600">club@fpt.edu.vn</div>
            <div className="text-sm text-slate-600">1900 1234</div>
            <div className="text-sm text-slate-600">Khu Công Nghệ Cao, Quận 9</div>
          </div>
        </div>
        <div className="border-t border-slate-200 py-4 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} FPTClub. All rights reserved.
        </div>
      </footer>
    </div>
  )
}

function IconBell() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M18 8a6 6 0 1 0-12 0c0 7-3 7-3 7h18s-3 0-3-7Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13.73 21a2 2 0 0 1-3.46 0"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}

function formatDateTime(iso: string) {
  try {
    const d = new Date(iso)
    if (Number.isNaN(d.getTime())) return '—'
    return d.toLocaleString('vi-VN', { hour12: false })
  } catch {
    return iso
  }
}

function IconUser() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M20 21c0-4.418-3.582-8-8-8s-8 3.582-8 8"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M12 13a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"
        stroke="currentColor"
        strokeWidth="2"
      />
    </svg>
  )
}

function IconIdCard() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7Z"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M8 9h5M8 13h8M8 16h6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}

function IconLogout() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M10 17l5-5-5-5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15 12H3"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M21 4v16"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.35"
      />
    </svg>
  )
}
