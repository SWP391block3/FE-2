 import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  apiAdminCreateUser,
  apiAdminDisableUser,
  apiAdminListUsers,
  apiAdminUpdateUser,
  apiAdminUserDetail,
} from '../../../../api/admin'

export function AdminUsersPage() {
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('')
  const [showCreate, setShowCreate] = useState(false)
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null)
  const [createEmail, setCreateEmail] = useState('')
  const [createPassword, setCreatePassword] = useState('')
  const [createRole, setCreateRole] = useState<'STUDENT' | 'LEADER' | 'ADMIN'>('STUDENT')

  const queryKey = useMemo(() => ['admin', 'users', { search, role }], [search, role])

  const { data, isLoading, isError } = useQuery({
    queryKey,
    queryFn: () => apiAdminListUsers({ search: search || undefined, role: role || undefined }),
  })

  const detailQuery = useQuery({
    queryKey: ['admin', 'user-detail', selectedUserId],
    queryFn: async () => {
      if (!selectedUserId) throw new Error('Missing userId')
      return apiAdminUserDetail(selectedUserId)
    },
    enabled: !!selectedUserId,
  })

  const disableMutation = useMutation({
    mutationFn: async (userId: string) => apiAdminDisableUser(userId),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['admin', 'users'] })
    },
  })

  const enableMutation = useMutation({
    mutationFn: async (userId: string) => apiAdminUpdateUser(userId, { isActive: true }),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['admin', 'users'] })
    },
  })

  const createMutation = useMutation({
    mutationFn: async () =>
      apiAdminCreateUser({
        email: createEmail.trim(),
        password: createPassword,
        role: createRole,
      }),
    onSuccess: async () => {
      setCreateEmail('')
      setCreatePassword('')
      setCreateRole('STUDENT')
      setShowCreate(false)
      await qc.invalidateQueries({ queryKey: ['admin', 'users'] })
      await qc.invalidateQueries({ queryKey: ['admin', 'dashboard'] })
    },
  })

  const items = data?.items ?? []

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-600">
            Quản trị
          </div>
          <div className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900">Người dùng</div>
          <div className="mt-1 text-sm text-slate-600">Tìm kiếm, lọc và quản lý tài khoản</div>
        </div>

        <div className="flex w-full gap-2 sm:w-auto">
          <input
            className="lb-input rounded-full sm:w-[260px]"
            placeholder="Tìm kiếm..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button
            className="lb-btn lb-btn-primary"
            type="button"
            onClick={() => setShowCreate((v) => !v)}
          >
            {showCreate ? 'Đóng' : 'Tạo'}
          </button>
        </div>
      </div>

      {showCreate && (
        <div className="lb-card p-6">
          <div className="text-base font-semibold text-slate-900">Tạo người dùng</div>
          <div className="mt-1 text-sm text-slate-600">Tạo nhanh tài khoản (mật khẩu nhập tay)</div>

          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <div className="space-y-1.5 md:col-span-1">
              <label className="lb-label">Email</label>
              <input
                className="lb-input"
                value={createEmail}
                onChange={(e) => setCreateEmail(e.target.value)}
                placeholder="email@..."
              />
            </div>
            <div className="space-y-1.5 md:col-span-1">
              <label className="lb-label">Mật khẩu</label>
              <input
                className="lb-input"
                value={createPassword}
                onChange={(e) => setCreatePassword(e.target.value)}
                placeholder="Tối thiểu 6 ký tự"
                type="password"
              />
            </div>
            <div className="space-y-1.5 md:col-span-1">
              <label className="lb-label">Vai trò</label>
              <select
                className="lb-input"
                value={createRole}
                onChange={(e) => {
                  const v = e.target.value
                  if (v === 'STUDENT' || v === 'LEADER' || v === 'ADMIN') {
                    setCreateRole(v)
                  }
                }}
              >
                <option value="STUDENT">Sinh viên</option>
                <option value="LEADER">Quản lý</option>
                
              </select>
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-end">
            <button
              className="lb-btn-outline"
              type="button"
              onClick={() => setShowCreate(false)}
            >
              Hủy
            </button>
            <button
              className="lb-btn lb-btn-primary disabled:opacity-50"
              type="button"
              disabled={
                createMutation.isPending ||
                createEmail.trim().length === 0 ||
                createPassword.length < 6
              }
              onClick={() => createMutation.mutate()}
            >
              {createMutation.isPending ? 'Đang tạo...' : 'Tạo người dùng'}
            </button>
          </div>

          {createMutation.isError && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              Tạo người dùng thất bại (có thể email bị trùng).
            </div>
          )}
        </div>
      )}

      <div className="lb-card p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm text-slate-600">Lọc theo vai trò</div>
          <select
            className="lb-input sm:w-[220px]"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            <option value="">Tất cả</option>
            <option value="STUDENT">Sinh viên</option>
            <option value="LEADER">Quản lý</option>
            
          </select>
        </div>

        <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200">
          <div className="grid grid-cols-12 bg-slate-50 px-4 py-3 text-xs font-semibold text-slate-600">
            <div className="col-span-5">Email</div>
            <div className="col-span-2">Vai trò</div>
            <div className="col-span-3">Trạng thái</div>
            <div className="col-span-2 text-right">Hành động</div>
          </div>

          <div className="divide-y divide-slate-200 bg-white">
            {isLoading && (
              <div className="px-4 py-3 text-sm text-slate-600">Đang tải...</div>
            )}
            {isError && (
              <div className="px-4 py-3 text-sm text-red-700">
                Không tải được danh sách người dùng.
              </div>
            )}
            {!isLoading && !isError && items.length === 0 && (
              <div className="px-4 py-3 text-sm text-slate-600">Không có dữ liệu.</div>
            )}
            {items.map((u) => (
              <div key={u.id} className="grid grid-cols-12 items-center gap-2 px-4 py-3 text-sm">
                <div className="col-span-5 font-semibold text-slate-900">{u.email}</div>
                <div className="col-span-2 text-slate-700">{formatRole(u.role)}</div>
                <div className="col-span-3">
                  {u.isActive === false ? (
                    <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">
                      Đã khóa
                    </span>
                  ) : (
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                      Đang hoạt động
                    </span>
                  )}
                </div>
                <div className="col-span-2 flex justify-end gap-2">
                  <button
                    className="lb-btn-outline px-3 py-1.5 text-xs"
                    type="button"
                    onClick={() => setSelectedUserId(u.id)}
                  >
                    Chi tiết
                  </button>
                  {u.isActive === false ? (
                    <button
                      className="lb-btn-outline px-3 py-1.5 text-xs disabled:opacity-50"
                      type="button"
                      disabled={enableMutation.isPending}
                      onClick={() => enableMutation.mutate(u.id)}
                    >
                      Mở khóa
                    </button>
                  ) : (
                    <button
                      className="lb-btn-outline px-3 py-1.5 text-xs disabled:opacity-50"
                      type="button"
                      disabled={disableMutation.isPending}
                      onClick={() => disableMutation.mutate(u.id)}
                    >
                      Khóa
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {selectedUserId && (
        <AdminUserDetailModal
          isLoading={detailQuery.isLoading}
          isError={detailQuery.isError}
          user={detailQuery.data?.user || null}
          onClose={() => setSelectedUserId(null)}
        />
      )}
    </div>
  )
}

function AdminUserDetailModal({
  isLoading,
  isError,
  user,
  onClose,
}: {
  isLoading: boolean
  isError: boolean
  user: any | null
  onClose: () => void
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-3xl rounded-3xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <div className="text-sm font-semibold text-slate-900">Chi tiết người dùng</div>
            <div className="mt-0.5 text-xs text-slate-500">{user?.email || '—'}</div>
          </div>
          <button type="button" className="lb-btn-outline" onClick={onClose}>
            Đóng
          </button>
        </div>

        <div className="p-5">
          {isLoading && <div className="lb-card-muted p-4 text-sm text-slate-600">Đang tải...</div>}
          {isError && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              Không tải được dữ liệu.
            </div>
          )}

          {!isLoading && !isError && !user && (
            <div className="lb-card-muted p-4 text-sm text-slate-600">Không có dữ liệu.</div>
          )}

          {!isLoading && !isError && user && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="text-sm font-semibold text-slate-900 mb-2">Tài khoản</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-slate-600">Email:</span>
                    <div className="font-medium text-slate-900">{user.email}</div>
                  </div>
                  <div>
                    <span className="text-slate-600">Vai trò:</span>
                    <div className="font-medium text-slate-900">{formatRole(user.role)}</div>
                  </div>
                  <div>
                    <span className="text-slate-600">Trạng thái:</span>
                    <div className="font-medium text-slate-900">
                      {user.isActive === false ? 'Đã khóa' : 'Đang hoạt động'}
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-600">Hoàn thiện hồ sơ:</span>
                    <div className="font-medium text-slate-900">
                      {user.profileComplete ? 'Đã hoàn thiện' : 'Chưa hoàn thiện'}
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="text-slate-600">
                      {user.role === 'LEADER' ? 'Leader của CLB:' : 'Thành viên của CLB:'}
                    </span>
                    <div className="font-medium text-slate-900">
                      {user.role === 'LEADER'
                        ? (user.leaderOfClub?.name || user.leaderOfClubId || '—')
                        : (Array.isArray(user.memberOfClubs) && user.memberOfClubs.length
                            ? user.memberOfClubs.map((c: any) => c?.name).filter(Boolean).join(', ')
                            : '—')}
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="text-sm font-semibold text-slate-900 mb-2">Thông tin cá nhân</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-slate-600">Họ tên:</span>
                    <div className="font-medium text-slate-900">{user.fullName || '—'}</div>
                  </div>
                  <div>
                    <span className="text-slate-600">MSSV:</span>
                    <div className="font-medium text-slate-900">{user.studentId || '—'}</div>
                  </div>
                  <div>
                    <span className="text-slate-600">SĐT:</span>
                    <div className="font-medium text-slate-900">{user.phone || '—'}</div>
                  </div>
                  <div>
                    <span className="text-slate-600">Ngành:</span>
                    <div className="font-medium text-slate-900">{user.major || '—'}</div>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="text-slate-600">Địa chỉ:</span>
                    <div className="font-medium text-slate-900">{user.address || '—'}</div>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="text-sm font-semibold text-slate-900 mb-2">Thời gian</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-slate-600">Tạo lúc:</span>
                    <div className="font-medium text-slate-900">{new Date(user.createdAt).toLocaleString('vi-VN', { hour12: false })}</div>
                  </div>
                  <div>
                    <span className="text-slate-600">Cập nhật:</span>
                    <div className="font-medium text-slate-900">{new Date(user.updatedAt).toLocaleString('vi-VN', { hour12: false })}</div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function formatRole(role: string) {
  if (role === 'STUDENT') return 'Sinh viên'
  if (role === 'LEADER') return 'Quản lý'
  if (role === 'ADMIN') return 'Quản trị'
  return role
}
