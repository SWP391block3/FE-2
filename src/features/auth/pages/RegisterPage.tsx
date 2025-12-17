import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from 'react-router-dom'
import { type AuthState, useAuthStore } from '../store/authStore'

const schema = z
  .object({
    fullName: z.string().min(1),
    email: z.string().email(),
    password: z.string().min(6),
    confirmPassword: z.string().min(6),
    studentId: z.string().min(1),
    phone: z.string().min(1),
    major: z.string().min(1),
    address: z.string().min(1),
    agree: z.boolean().refine((v) => v === true, {
      message: 'Bạn cần đồng ý với điều khoản',
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords must match',
    path: ['confirmPassword'],
  })

type FormValues = z.infer<typeof schema>

export function RegisterPage() {
  const navigate = useNavigate()
  const registerUser = useAuthStore((s: AuthState) => s.register)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    mode: 'onChange',
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
      studentId: '',
      phone: '',
      major: '',
      address: '',
      agree: false,
    },
  })

  const agree = watch('agree')
  const isValid = Object.keys(errors).length === 0

  const onSubmit = async (values: FormValues) => {
    setSubmitError(null)
    try {
      await registerUser({
        fullName: values.fullName,
        email: values.email,
        password: values.password,
        confirmPassword: values.confirmPassword,
        studentId: values.studentId,
        phone: values.phone,
        major: values.major,
        address: values.address,
        agree: true,
      })
      navigate('/login', { replace: true })
    } catch (e) {
      setSubmitError('Đăng ký thất bại. Vui lòng kiểm tra lại thông tin.')
    }
  }

  return (
    <div className="space-y-5">
      <div className="text-center">
        <div className="text-xl font-semibold text-slate-900">Đăng ký FPTClub</div>
        <div className="mt-1 text-sm text-slate-500">Tạo tài khoản để tham gia các CLB</div>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-slate-700">Họ và tên</label>
          <input
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-orange-200 focus:border-orange-300 focus:ring-4"
            type="text"
            placeholder="VD: Nguyễn Văn A"
            {...register('fullName')}
          />
          {errors.fullName && (
            <div className="text-sm text-red-600">{errors.fullName.message}</div>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-slate-700">Email</label>
          <input
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-orange-200 focus:border-orange-300 focus:ring-4"
            type="email"
            placeholder="your.email@fpt.edu.vn"
            {...register('email')}
          />
          {errors.email && (
            <div className="text-sm text-red-600">{errors.email.message}</div>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-slate-700">Mã số sinh viên (MSSV)</label>
          <input
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-orange-200 focus:border-orange-300 focus:ring-4"
            type="text"
            placeholder="VD: SE123456"
            {...register('studentId')}
          />
          {errors.studentId && (
            <div className="text-sm text-red-600">{errors.studentId.message}</div>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-slate-700">Số điện thoại</label>
          <input
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-orange-200 focus:border-orange-300 focus:ring-4"
            type="tel"
            placeholder="VD: 09xxxxxxxx"
            {...register('phone')}
          />
          {errors.phone && (
            <div className="text-sm text-red-600">{errors.phone.message}</div>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-slate-700">Ngành</label>
          <select
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-orange-200 focus:border-orange-300 focus:ring-4"
            {...register('major')}
          >
            <option value="">Chọn ngành</option>
            <option value="SE">Kỹ Thuật Phần Mềm</option>
            <option value="GD">Thiết Kế Đồ Họa</option>
            <option value="EL">Ngôn Ngữ Anh</option>
            <option value="BA">Quản Trị Kinh Doanh</option>
            <option value="AI">Trí Tuệ Nhân Tạo</option>
          </select>
          {errors.major && (
            <div className="text-sm text-red-600">{errors.major.message}</div>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-slate-700">Địa chỉ</label>
          <input
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-orange-200 focus:border-orange-300 focus:ring-4"
            type="text"
            placeholder="VD: Thạch Hòa, Thạch Thất, Hà Nội"
            {...register('address')}
          />
          {errors.address && (
            <div className="text-sm text-red-600">{errors.address.message}</div>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-slate-700">Mật khẩu</label>
          <input
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-orange-200 focus:border-orange-300 focus:ring-4"
            type="password"
            placeholder="Tối thiểu 6 ký tự"
            {...register('password')}
          />
          {errors.password && (
            <div className="text-sm text-red-600">{errors.password.message}</div>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-slate-700">Xác nhận mật khẩu</label>
          <input
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-orange-200 focus:border-orange-300 focus:ring-4"
            type="password"
            placeholder="••••••••"
            {...register('confirmPassword')}
          />
          {errors.confirmPassword && (
            <div className="text-sm text-red-600">
              {errors.confirmPassword.message}
            </div>
          )}
        </div>

        <label className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
          <input
            type="checkbox"
            className="mt-0.5 h-4 w-4 rounded border-slate-300"
            {...register('agree')}
          />
          <div className="text-sm text-slate-700">
            Tôi đồng ý với <span className="font-semibold">Điều khoản sử dụng</span> và{' '}
            <span className="font-semibold">Chính sách bảo mật</span> của FPTClub.
            {errors.agree && (
              <div className="mt-1 text-sm text-red-600">{errors.agree.message}</div>
            )}
          </div>
        </label>

        <button
          className="w-full rounded-xl bg-gradient-to-r from-orange-500 to-pink-500 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_20px_45px_-30px_rgba(249,115,22,0.9)] hover:opacity-95 disabled:opacity-50"
          disabled={isSubmitting || !agree || !isValid}
          type="submit"
        >
          Đăng ký
        </button>

        {submitError && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {submitError}
          </div>
        )}
      </form>
    </div>
  )
}
