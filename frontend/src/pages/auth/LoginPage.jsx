import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { ArrowRight, BarChart3, Boxes, Eye, EyeOff, Leaf, LoaderCircle, LockKeyhole, ScanBarcode, Store, UserPlus, UserRound } from 'lucide-react'
import { useAuth } from '../../services/AuthContext'

export default function LoginPage() {
  const { session, login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  if (session) return <Navigate to="/" replace />

  const submit = async (event) => {
    event.preventDefault()
    setLoading(true); setError('')
    try { await login(form.username, form.password); navigate('/') }
    catch (requestError) {
      setError(requestError.response?.data?.message || `Không thể kết nối backend từ ${window.location.origin}. Hãy mở frontend tại http://127.0.0.1:5173.`)
    }
    finally { setLoading(false) }
  }

  return (
    <main className="min-h-screen bg-brand-900 p-3 sm:p-5">
      <div className="mx-auto grid min-h-[calc(100vh-1.5rem)] max-w-[1450px] overflow-hidden rounded-[28px] bg-cream shadow-2xl sm:min-h-[calc(100vh-2.5rem)] lg:grid-cols-[1.12fr_.88fr]">
        <section className="relative hidden overflow-hidden bg-brand-900 p-10 text-white lg:flex lg:flex-col xl:p-14">
          <div className="absolute -right-20 -top-24 size-[420px] rounded-full border-[80px] border-emerald-300/10" />
          <div className="absolute bottom-[-200px] left-[-80px] size-[520px] rounded-full bg-brand-500/10 blur-3xl" />
          <div className="relative z-10 flex items-center gap-3"><span className="grid size-11 place-items-center rounded-2xl bg-citrus text-brand-900"><Store className="size-6" strokeWidth={2.5} /></span><div><div className="display text-2xl font-extrabold">grovia</div><div className="text-[10px] font-bold uppercase tracking-[.2em] text-emerald-200/60">Retail system</div></div></div>
          <div className="relative z-10 my-auto max-w-2xl py-14">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-white/[.06] px-3 py-1.5 text-xs font-bold text-emerald-100"><Leaf className="size-3.5" /> Vận hành nhẹ nhàng mỗi ngày</span>
            <h1 className="display mt-7 text-5xl font-extrabold leading-[1.08] tracking-[-.055em] xl:text-6xl">Cửa hàng gọn gàng.<br /><span className="text-citrus">Kinh doanh rõ ràng.</span></h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-emerald-50/65">Một không gian duy nhất để bán hàng, kiểm soát tồn kho và theo dõi hiệu quả kinh doanh theo thời gian thực.</p>
            <div className="mt-10 grid max-w-xl grid-cols-3 gap-3">
              {[{ icon: ScanBarcode, label: 'Bán hàng nhanh', value: '< 30 giây' }, { icon: Boxes, label: 'Tồn kho', value: 'Tự động' }, { icon: BarChart3, label: 'Báo cáo', value: 'Trực quan' }].map(({ icon: Icon, label, value }) => <div key={label} className="rounded-2xl border border-white/10 bg-white/[.06] p-4 backdrop-blur"><Icon className="size-5 text-citrus" /><p className="mt-5 text-lg font-extrabold">{value}</p><p className="mt-1 text-xs text-emerald-100/55">{label}</p></div>)}
            </div>
          </div>
          <p className="relative z-10 text-xs text-emerald-100/40">© 2026 Grovia · Phần mềm quản lý bán lẻ</p>
        </section>

        <section className="flex items-center justify-center p-6 sm:p-10 xl:p-16">
          <div className="w-full max-w-[430px]">
            <div className="mb-10 flex items-center gap-3 lg:hidden"><span className="grid size-10 place-items-center rounded-2xl bg-brand-900 text-citrus"><Store className="size-5" /></span><span className="display text-xl font-extrabold">grovia</span></div>
            <span className="grid size-12 place-items-center rounded-2xl bg-brand-100 text-brand-700"><LockKeyhole className="size-5" /></span>
            <h2 className="display mt-6 text-3xl font-extrabold sm:text-4xl">Chào mừng trở lại</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">Đăng nhập để bắt đầu phiên làm việc tại Grovia Mart.</p>

            <form onSubmit={submit} className="mt-8 space-y-5">
              <label className="block"><span className="field-label">Tên đăng nhập</span><span className="relative block"><UserRound className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" /><input autoFocus className="field pl-10" value={form.username} onChange={(event) => setForm({ ...form, username: event.target.value })} placeholder="Nhập tên đăng nhập" required /></span></label>
              <label className="block"><span className="field-label">Mật khẩu</span><span className="relative block"><LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" /><input className="field px-10" type={showPassword ? 'text' : 'password'} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder="Nhập mật khẩu" required minLength={6} /><button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-slate-700" onClick={() => setShowPassword(!showPassword)} aria-label="Hiện hoặc ẩn mật khẩu">{showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button></span></label>
              {error && <p className="rounded-xl border border-rose-100 bg-rose-50 px-3.5 py-3 text-sm font-medium text-rose-700">{error}</p>}
              <button className="btn-primary h-12 w-full" disabled={loading}>{loading ? <LoaderCircle className="size-5 animate-spin" /> : <><span>Đăng nhập</span><ArrowRight className="size-4" /></>}</button>
            </form>

            <div className="my-6 flex items-center gap-3 text-xs font-semibold text-slate-400"><span className="h-px flex-1 bg-slate-200" />Chưa có tài khoản?<span className="h-px flex-1 bg-slate-200" /></div>
            <Link className="btn-secondary h-12 w-full" to="/register"><UserPlus className="size-4 text-brand-600" /> Đăng ký tài khoản USER</Link>
          </div>
        </section>
      </div>
    </main>
  )
}
