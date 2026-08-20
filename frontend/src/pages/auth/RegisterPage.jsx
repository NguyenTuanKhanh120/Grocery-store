import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import {
  ArrowLeft, ArrowRight, CheckCircle2, Eye, EyeOff, LoaderCircle,
  LockKeyhole, Mail, ShieldCheck, Store, UserPlus, UserRound,
} from 'lucide-react'
import { useAuth } from '../../services/AuthContext'

const initialForm = {
  fullName: '',
  username: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: '',
}

export default function RegisterPage() {
  const { session, register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState(initialForm)
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  if (session) return <Navigate to={session.user?.role === 'ADMIN' ? '/' : '/pos'} replace />

  const update = (name) => (event) => setForm((current) => ({ ...current, [name]: event.target.value }))

  const submit = async (event) => {
    event.preventDefault()
    setError('')

    if (form.password !== form.confirmPassword) {
      setError('Mật khẩu xác nhận không khớp.')
      return
    }

    setLoading(true)
    try {
      await register(form)
      navigate('/pos', { replace: true })
    } catch (requestError) {
      const validationErrors = requestError.response?.data?.errors
      const firstValidationError = validationErrors
        ? Object.values(validationErrors).flat()[0]
        : null
      setError(requestError.response?.data?.message || firstValidationError || 'Không thể đăng ký tài khoản. Vui lòng thử lại.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-brand-900 p-3 sm:p-5">
      <div className="mx-auto grid min-h-[calc(100vh-1.5rem)] max-w-[1450px] overflow-hidden rounded-[28px] bg-cream shadow-2xl sm:min-h-[calc(100vh-2.5rem)] lg:grid-cols-[.85fr_1.15fr]">
        <section className="relative hidden overflow-hidden bg-brand-900 p-10 text-white lg:flex lg:flex-col xl:p-14">
          <div className="absolute -left-24 -top-24 size-[420px] rounded-full border-[80px] border-emerald-300/10" />
          <div className="relative z-10 flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-2xl bg-citrus text-brand-900"><Store className="size-6" strokeWidth={2.5} /></span>
            <div><div className="display text-2xl font-extrabold">grovia</div><div className="text-[10px] font-bold uppercase tracking-[.2em] text-emerald-200/60">Retail system</div></div>
          </div>
          <div className="relative z-10 my-auto max-w-lg py-14">
            <span className="grid size-13 place-items-center rounded-2xl bg-citrus text-brand-900"><ShieldCheck className="size-6" /></span>
            <h1 className="display mt-7 text-4xl font-extrabold leading-tight tracking-[-.05em] xl:text-5xl">Tạo tài khoản.<br /><span className="text-citrus">Bắt đầu bán hàng.</span></h1>
            <p className="mt-5 text-sm leading-7 text-emerald-50/65">Tài khoản đăng ký mới được cấp quyền USER để bán hàng, quản lý khách hàng và xem hóa đơn của chính mình.</p>
            <div className="mt-8 space-y-3">
              {['Bán hàng và tạo hóa đơn', 'Tìm kiếm sản phẩm', 'Thêm và chăm sóc khách hàng'].map((item) => (
                <div key={item} className="flex items-center gap-3 text-sm font-semibold text-emerald-50/80"><CheckCircle2 className="size-4 text-citrus" />{item}</div>
              ))}
            </div>
          </div>
          <p className="relative z-10 text-xs text-emerald-100/40">Tài khoản ADMIN chỉ được tạo bởi quản trị viên.</p>
        </section>

        <section className="flex items-center justify-center p-6 sm:p-10 xl:p-14">
          <div className="w-full max-w-2xl">
            <div className="mb-8 flex items-center justify-between">
              <div className="flex items-center gap-3 lg:hidden"><span className="grid size-10 place-items-center rounded-2xl bg-brand-900 text-citrus"><Store className="size-5" /></span><span className="display text-xl font-extrabold">grovia</span></div>
              <Link to="/login" className="btn-ghost ml-auto px-2"><ArrowLeft className="size-4" /> Quay lại đăng nhập</Link>
            </div>
            <span className="grid size-12 place-items-center rounded-2xl bg-brand-100 text-brand-700"><UserPlus className="size-5" /></span>
            <h2 className="display mt-5 text-3xl font-extrabold sm:text-4xl">Đăng ký tài khoản USER</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">Điền thông tin bên dưới để tạo tài khoản và đăng nhập ngay.</p>

            <form onSubmit={submit} className="mt-7">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Họ và tên *" icon={UserRound}><input className="field pl-10" value={form.fullName} onChange={update('fullName')} required autoFocus placeholder="Nguyễn Văn A" /></Field>
                <Field label="Tên đăng nhập *" icon={UserRound}><input className="field pl-10" value={form.username} onChange={update('username')} required minLength={3} maxLength={40} placeholder="nguyenvana" autoComplete="username" /></Field>
                <Field label="Email" icon={Mail}><input className="field pl-10" type="email" value={form.email} onChange={update('email')} placeholder="email@example.com" /></Field>
                <Field label="Số điện thoại" icon={UserRound}><input className="field pl-10" value={form.phone} onChange={update('phone')} placeholder="0901234567" inputMode="tel" /></Field>
                <Field label="Mật khẩu *" icon={LockKeyhole}>
                  <input className="field px-10" type={showPassword ? 'text' : 'password'} value={form.password} onChange={update('password')} required minLength={6} placeholder="Tối thiểu 6 ký tự" autoComplete="new-password" />
                  <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-slate-700" onClick={() => setShowPassword((value) => !value)} aria-label="Hiện hoặc ẩn mật khẩu">{showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button>
                </Field>
                <Field label="Xác nhận mật khẩu *" icon={LockKeyhole}><input className="field pl-10" type={showPassword ? 'text' : 'password'} value={form.confirmPassword} onChange={update('confirmPassword')} required minLength={6} placeholder="Nhập lại mật khẩu" autoComplete="new-password" /></Field>
              </div>

              {error && <p className="mt-4 rounded-xl border border-rose-100 bg-rose-50 px-3.5 py-3 text-sm font-medium text-rose-700">{error}</p>}
              <button className="btn-primary mt-6 h-12 w-full" disabled={loading}>{loading ? <LoaderCircle className="size-5 animate-spin" /> : <><span>Tạo tài khoản USER</span><ArrowRight className="size-4" /></>}</button>
            </form>
            <p className="mt-5 text-center text-sm text-slate-500">Đã có tài khoản? <Link to="/login" className="font-bold text-brand-600 hover:text-brand-700">Đăng nhập</Link></p>
          </div>
        </section>
      </div>
    </main>
  )
}

function Field({ label, icon: Icon, children }) {
  return <label className="block"><span className="field-label">{label}</span><span className="relative block"><Icon className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />{children}</span></label>
}
