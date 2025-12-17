import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { type AuthState, useAuthStore } from '../../../auth/store/authStore'
import { useNavigate } from 'react-router-dom'
import { apiStudentUpdateProfile, type StudentProfileUpdateResponse } from '../../../../api/student'
import { apiLeaderUpdateProfile, type LeaderProfileUpdateResponse } from '../../../../api/leader'

const schema = z.object({
  fullName: z.string().min(1),
  major: z.string().min(1),
  dob: z.string().min(1),
  address: z.string().min(1),
  phone: z.string().min(8),
  studentId: z.string().min(1),
})

type FormValues = z.infer<typeof schema>

export function StudentProfileEditPage() {
  const navigate = useNavigate()
  const user = useAuthStore((s: AuthState) => s.user)
  const accessToken = useAuthStore((s: AuthState) => s.accessToken)
  const setSession = useAuthStore((s: AuthState) => s.setSession)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: user?.fullName || '',
      major: user?.major || '',
      dob: user?.dob || '',
      address: user?.address || '',
      phone: user?.phone || '',
      studentId: user?.studentId || '',
    },
  })

  const onSubmit = async (values: FormValues) => {
    if (!user || !accessToken) return

    const res: StudentProfileUpdateResponse | LeaderProfileUpdateResponse =
      user.role === 'LEADER'
        ? await apiLeaderUpdateProfile(values)
        : await apiStudentUpdateProfile(values)

    setSession({
      accessToken,
      user: {
        ...user,
        profileComplete: res.user.profileComplete,
        hasSeenProfileEdit: res.user.hasSeenProfileEdit,
        fullName: res.user.fullName,
        dob: res.user.dob,
        studentId: res.user.studentId,
        phone: res.user.phone,
        major: res.user.major,
        address: res.user.address,
      },
    })

    navigate(user.role === 'LEADER' ? '/leader/dashboard' : '/', { replace: true })
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="text-2xl font-extrabold tracking-tight text-slate-900">Cập nhật hồ sơ</div>
        <div className="mt-1 text-sm text-slate-600">
         Bạn phải hoàn thành cập nhật thông tin trước khi sử dụng hệ thống
        </div>
      </div>

      <div className="lb-card p-5">
        <form className="grid gap-4" onSubmit={handleSubmit(onSubmit)}>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Họ tên" error={errors.fullName?.message}>
              <input className="lb-input" {...register('fullName')} />
            </Field>
            <Field label="Ngành" error={errors.major?.message}>
              <input className="lb-input" {...register('major')} />
            </Field>
            <Field label="Ngày sinh" error={errors.dob?.message}>
              <input className="lb-input" type="date" {...register('dob')} />
            </Field>
            <Field label="Số điện thoại" error={errors.phone?.message}>
              <input className="lb-input" {...register('phone')} />
            </Field>
            <Field label="MSSV" error={errors.studentId?.message}>
              <input className="lb-input" {...register('studentId')} />
            </Field>
          </div>

          <Field label="Địa chỉ" error={errors.address?.message}>
            <input className="lb-input" {...register('address')} />
          </Field>

          <div className="flex items-center gap-3">
            <button className="lb-btn lb-btn-primary" disabled={isSubmitting} type="submit">
              Lưu
            </button>
            <button
              className="lb-btn lb-btn-secondary"
              onClick={() => navigate('/')}
              type="button"
            >
              Trang chủ
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function Field({
  label,
  error,
  children,
}: {
  label: string
  error?: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-1.5">
      <label className="lb-label">{label}</label>
      {children}
      {error && <div className="text-sm text-red-600">{error}</div>}
    </div>
  )
}
