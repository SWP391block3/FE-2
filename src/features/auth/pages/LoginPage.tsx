import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import axios from 'axios'

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
})

type FormValues = z.infer<typeof schema>

export function LoginPage() {
  const navigate = useNavigate()
  const login = useAuthStore((s) => s.login)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) })

  const onSubmit = async (values: FormValues) => {
    setSubmitError(null)
    try {
      const user = await login(values)
      const role = user.role

      if (role === 'ADMIN') {
        navigate('/admin/dashboard', { replace: true })
        return
      }

      if (role === 'LEADER') {
        navigate('/leader/dashboard', { replace: true })
        return
      }

      if (!user.profileComplete) {
        navigate('/profile/edit', { replace: true })
        return
      }

      navigate('/', { replace: true })
    } catch (e) {
      if (axios.isAxiosError(e) && e.response?.status === 403) {
        setSubmitError('Tài khoản của bạn đã bị khóa. Vui lòng liên hệ admin.')
        return
      }
      setSubmitError('Email hoặc mật khẩu không đúng.')
    }
  }

  return (
    <div className="space-y-5">
      <div className="text-center">
        <div className="text-xl font-semibold text-slate-900">Đăng nhập FPTClub</div>
        <div className="mt-1 text-sm text-slate-500">Chào mừng bạn quay trở lại!</div>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-slate-700">Email</label>
          <input
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-orange-200 focus:border-orange-300 focus:ring-4"
            type="email"
            placeholder="your.email@example.com"
            {...register('email')}
          />
          {errors.email && (
            <div className="text-sm text-red-600">{errors.email.message}</div>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-slate-700">Mật khẩu</label>
          <input
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-orange-200 focus:border-orange-300 focus:ring-4"
            type="password"
            placeholder="••••••••"
            {...register('password')}
          />
          {errors.password && (
            <div className="text-sm text-red-600">{errors.password.message}</div>
          )}
        </div>

        <button
          className="w-full rounded-xl bg-gradient-to-r from-orange-500 to-pink-500 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_20px_45px_-30px_rgba(249,115,22,0.9)] hover:opacity-95 disabled:opacity-50"
          disabled={isSubmitting}
          type="submit"
        >
          Đăng nhập
        </button>

        {submitError && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {submitError}
          </div>
        )}

        <button
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 hover:bg-slate-50"
          type="button"
          onClick={() => navigate('/register')}
        >
          Đăng ký ngay
        </button>
      </form>
    </div>
  )
}
