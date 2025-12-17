 import { useMemo, useRef, useState } from 'react'
 import { useMutation, useQueryClient } from '@tanstack/react-query'
 import { apiAdminCreateClubWithLeader } from '../../../../api/admin'

export function AdminClubCreatePage() {
  const qc = useQueryClient()
  const [clubName, setClubName] = useState('')
  const [clubDescription, setClubDescription] = useState('')
  const [clubTags, setClubTags] = useState('')
  const [coverImageUrl, setCoverImageUrl] = useState('')
  const [bannerImageUrl, setBannerImageUrl] = useState('')
  const [highlightsText, setHighlightsText] = useState('')
  const [leaderEmail, setLeaderEmail] = useState('')
  const [leaderPassword, setLeaderPassword] = useState('')

  const coverFileRef = useRef<HTMLInputElement | null>(null)
  const bannerFileRef = useRef<HTMLInputElement | null>(null)
  const [created, setCreated] = useState<null | {
    clubName: string
    leaderEmail: string
    leaderPassword: string
  }>(null)

  const canSubmit = useMemo(() => {
    return clubName.trim().length > 0 && leaderEmail.trim().length > 0 && leaderPassword.length >= 6
  }, [clubName, leaderEmail, leaderPassword])

  const createMutation = useMutation({
    mutationFn: async () =>
      {
        const tags = clubTags
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
        const highlights = highlightsText
          .split(/\r?\n/)
          .map((s) => s.trim())
          .filter(Boolean)

        return apiAdminCreateClubWithLeader({
          club: {
            name: clubName.trim(),
            description: clubDescription.trim() || undefined,
            tags: tags.length > 0 ? tags : undefined,
            coverImageUrl: coverImageUrl || undefined,
            bannerImageUrl: bannerImageUrl || undefined,
            highlights: highlights.length > 0 ? highlights : undefined,
          },
          leader: { email: leaderEmail.trim(), password: leaderPassword },
        })
      },
    onSuccess: async () => {
      setCreated({ clubName: clubName.trim(), leaderEmail: leaderEmail.trim(), leaderPassword })
      setClubName('')
      setClubDescription('')
      setClubTags('')
      setCoverImageUrl('')
      setBannerImageUrl('')
      setHighlightsText('')
      setLeaderEmail('')
      setLeaderPassword('')
      await qc.invalidateQueries({ queryKey: ['admin', 'dashboard'] })
      await qc.invalidateQueries({ queryKey: ['admin', 'users'] })
      await qc.invalidateQueries({ queryKey: ['admin', 'clubs'] })
    },
  })

  const generatePassword = () => {
    const base = Math.random().toString(36).slice(2, 8)
    const num = Math.floor(Math.random() * 900 + 100)
    setLeaderPassword(`Leader@${base}${num}`)
  }

  const readFileAsDataUrl = (file: File) => {
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result || ''))
      reader.onerror = () => reject(new Error('Failed to read file'))
      reader.readAsDataURL(file)
    })
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="inline-flex rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-600">
          Quản trị
        </div>
        <div className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900">Tạo CLB</div>
        <div className="mt-1 text-sm text-slate-600">
          Tạo CLB và tự tạo tài khoản quản lý (chỉ hiển thị mật khẩu 1 lần)
        </div>
      </div>

      <div className="lb-card p-6">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <label className="lb-label">Tên CLB</label>
            <input
              className="lb-input"
              placeholder="VD: FPT Tech Club"
              value={clubName}
              onChange={(e) => setClubName(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <label className="lb-label">Email quản lý</label>
            <input
              className="lb-input"
              placeholder="leader@fpt.edu.vn"
              value={leaderEmail}
              onChange={(e) => setLeaderEmail(e.target.value)}
            />
          </div>
        </div>

        <div className="mt-4 space-y-1.5">
          <label className="lb-label">Mô tả</label>
          <input
            className="lb-input"
            placeholder="(tuỳ chọn)"
            value={clubDescription}
            onChange={(e) => setClubDescription(e.target.value)}
          />
        </div>

        <div className="mt-4 space-y-1.5">
          <label className="lb-label">Tags</label>
          <input
            className="lb-input"
            placeholder="VD: AI, Workshop, Project"
            value={clubTags}
            onChange={(e) => setClubTags(e.target.value)}
          />
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <label className="lb-label">Ảnh cover</label>
            <input
              ref={coverFileRef}
              className="hidden"
              type="file"
              accept="image/*"
              onChange={async (e) => {
                const f = e.target.files?.[0]
                if (!f) return
                const url = await readFileAsDataUrl(f)
                setCoverImageUrl(url)
              }}
            />
            <button
              className="lb-btn-outline mt-2"
              type="button"
              onClick={() => coverFileRef.current?.click()}
            >
              Chọn ảnh từ máy
            </button>
            {!!coverImageUrl && (
              <button
                className="lb-btn-outline mt-2"
                type="button"
                onClick={() => {
                  setCoverImageUrl('')
                  if (coverFileRef.current) coverFileRef.current.value = ''
                }}
              >
                Bỏ chọn
              </button>
            )}
          </div>
          <div className="space-y-1.5">
            <label className="lb-label">Ảnh nền (banner)</label>
            <input
              ref={bannerFileRef}
              className="hidden"
              type="file"
              accept="image/*"
              onChange={async (e) => {
                const f = e.target.files?.[0]
                if (!f) return
                const url = await readFileAsDataUrl(f)
                setBannerImageUrl(url)
              }}
            />
            <button
              className="lb-btn-outline mt-2"
              type="button"
              onClick={() => bannerFileRef.current?.click()}
            >
              Chọn ảnh từ máy
            </button>
            {!!bannerImageUrl && (
              <button
                className="lb-btn-outline mt-2"
                type="button"
                onClick={() => {
                  setBannerImageUrl('')
                  if (bannerFileRef.current) bannerFileRef.current.value = ''
                }}
              >
                Bỏ chọn
              </button>
            )}
          </div>
        </div>

        {(!!coverImageUrl || !!bannerImageUrl) && (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
              <div
                className="aspect-[4/3] w-full bg-cover bg-center"
                style={{ backgroundImage: coverImageUrl ? `url('${coverImageUrl}')` : undefined }}
              />
            </div>
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
              <div
                className="aspect-[4/3] w-full bg-cover bg-center"
                style={{ backgroundImage: bannerImageUrl ? `url('${bannerImageUrl}')` : undefined }}
              />
            </div>
          </div>
        )}

        <div className="mt-4 space-y-1.5">
          <label className="lb-label">Điểm nổi bật (mỗi dòng 1 ý)</label>
          <textarea
            className="lb-input min-h-[96px]"
            placeholder="Workshop 2 tuần/lần\nMentor review CV\nTeam project theo sprint"
            value={highlightsText}
            onChange={(e) => setHighlightsText(e.target.value)}
          />
        </div>


        <div className="mt-4 grid gap-3 md:grid-cols-[1fr_auto]">
          <div className="space-y-1.5">
            <label className="lb-label">Mật khẩu quản lý</label>
            <input
              className="lb-input"
              placeholder="Tối thiểu 6 ký tự"
              value={leaderPassword}
              onChange={(e) => setLeaderPassword(e.target.value)}
            />
          </div>
          <button
            className="lb-btn-outline h-10 px-4"
            type="button"
            onClick={generatePassword}
          >
            Tạo mật khẩu
          </button>
        </div>

        <div className="mt-4 lb-card-muted p-4 text-sm text-slate-600">
          Lưu ý: mật khẩu quản lý chỉ hiển thị sau khi tạo thành công.
        </div>

        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
          <button
            className="lb-btn lb-btn-primary"
            type="button"
            disabled={!canSubmit || createMutation.isPending}
            onClick={() => createMutation.mutate()}
          >
            {createMutation.isPending ? 'Đang tạo...' : 'Tạo CLB'}
          </button>
          <button
            className="lb-btn-outline"
            type="button"
            onClick={() => {
              setClubName('')
              setClubDescription('')
              setClubTags('')
              setCoverImageUrl('')
              setBannerImageUrl('')
              setHighlightsText('')
              setLeaderEmail('')
              setLeaderPassword('')
            }}
          >
            Hủy
          </button>
        </div>

        {createMutation.isError && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            Tạo CLB thất bại. Kiểm tra email quản lý có bị trùng không.
          </div>
        )}
      </div>

      {created && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-slate-900">
          <div className="text-base font-semibold">Tạo thành công</div>
          <div className="mt-1 text-sm text-slate-700">
            Đây là thông tin đăng nhập quản lý (chỉ hiển thị 1 lần).
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-emerald-200 bg-white p-3">
              <div className="text-xs font-semibold text-slate-600">CLB</div>
              <div className="mt-1 text-sm font-semibold">{created.clubName}</div>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-white p-3">
              <div className="text-xs font-semibold text-slate-600">Email quản lý</div>
              <div className="mt-1 text-sm font-semibold">{created.leaderEmail}</div>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-white p-3">
              <div className="text-xs font-semibold text-slate-600">Mật khẩu</div>
              <div className="mt-1 text-sm font-semibold">{created.leaderPassword}</div>
            </div>
          </div>

          <div className="mt-4 flex justify-end">
            <button
              className="lb-btn"
              type="button"
              onClick={() => setCreated(null)}
            >
              Đã lưu
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
