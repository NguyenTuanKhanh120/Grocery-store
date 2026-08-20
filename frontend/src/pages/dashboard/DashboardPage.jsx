import { useEffect, useState } from 'react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis } from 'recharts'
import { ArrowUpRight, Boxes, ChevronRight, CircleDollarSign, Clock3, PackageX, ReceiptText, ShoppingBasket, Sparkles, TriangleAlert, UsersRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import api from '../../api/api'
import { bestSellersDemo, dailyRevenueDemo, productsDemo } from '../../data/demo'
import { useAuth } from '../../services/AuthContext'
import { money, shortMoney, stockState } from '../../utils/format'

const fallbackDashboard = { revenueToday: 4560000, invoicesToday: 68, totalProducts: 520, lowStockProducts: 12, outOfStockProducts: 3, totalCustomers: 248, totalSuppliers: 18 }
const revenueModes = {
  day: { label: '1 ngày', title: 'Doanh thu hôm nay', endpoint: '/statistics/revenue/hourly' },
  week: { label: '7 ngày qua', title: 'Doanh thu 7 ngày', endpoint: '/statistics/revenue/daily?days=7' },
  month: { label: '1 tháng', title: 'Doanh thu 1 tháng', endpoint: '/statistics/revenue/daily?days=30' },
  year: { label: '1 năm', title: 'Doanh thu 1 năm', endpoint: '/statistics/revenue/monthly?months=12' },
}

const formatRevenueLabel = (label, period) => {
  if (period === 'day') return label
  if (period === 'year') return `${label.slice(5, 7)}/${label.slice(0, 4)}`
  return `${label.slice(8, 10)}/${label.slice(5, 7)}`
}

export default function DashboardPage() {
  const { user, session } = useAuth()
  const [dashboard, setDashboard] = useState(fallbackDashboard)
  const [revenue, setRevenue] = useState(dailyRevenueDemo)
  const [bestSellers, setBestSellers] = useState(bestSellersDemo)
  const [stockWarnings, setStockWarnings] = useState(productsDemo.filter((item) => item.quantity <= 10))
  const [revenuePeriod, setRevenuePeriod] = useState('week')

  useEffect(() => {
    if (session?.demo || user?.role !== 'ADMIN') return
    Promise.all([api.get('/statistics/dashboard'), api.get('/statistics/best-selling-products?limit=4'), api.get('/products?pageSize=100')])
      .then(([summary, top, productResponse]) => {
        setDashboard(summary.data)
        setBestSellers(top.data)
        setStockWarnings((productResponse.data.items || []).filter((item) => item.quantity <= 10).slice(0, 5))
      })
      .catch(() => {})
  }, [session?.demo, user?.role])

  useEffect(() => {
    if (session?.demo || user?.role !== 'ADMIN') return undefined
    let cancelled = false
    api.get(revenueModes[revenuePeriod].endpoint)
      .then((response) => { if (!cancelled) setRevenue(response.data) })
      .catch(() => {})
    return () => { cancelled = true }
  }, [revenuePeriod, session?.demo, user?.role])

  const hour = new Date().getHours()
  const revenueMode = revenueModes[revenuePeriod]
  const greeting = hour < 12 ? 'Chào buổi sáng' : hour < 18 ? 'Chào buổi chiều' : 'Chào buổi tối'
  const metrics = [
    { label: 'Doanh thu hôm nay', value: money(dashboard.revenueToday), icon: CircleDollarSign, tone: 'bg-brand-50 text-brand-700', trend: '+12,5%' },
    { label: 'Hóa đơn hôm nay', value: dashboard.invoicesToday, icon: ReceiptText, tone: 'bg-sky-50 text-sky-700', trend: '+8,2%' },
    { label: 'Sản phẩm đang bán', value: dashboard.totalProducts, icon: Boxes, tone: 'bg-violet-50 text-violet-700', trend: 'Ổn định' },
    { label: 'Cần nhập thêm', value: dashboard.lowStockProducts + dashboard.outOfStockProducts, icon: TriangleAlert, tone: 'bg-amber-50 text-amber-700', trend: `${dashboard.outOfStockProducts} hết hàng` },
  ]

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div><div className="mb-2 flex items-center gap-2 text-sm font-bold text-brand-600"><Sparkles className="size-4" /> {greeting}, {user?.fullName?.split(' ').slice(-1)[0]}!</div><h2 className="page-title">Cửa hàng hôm nay</h2><p className="page-copy">Theo dõi nhịp bán hàng và những việc cần ưu tiên.</p></div>
        <Link to="/pos" className="btn-primary"><ShoppingBasket className="size-4" /> Bắt đầu bán hàng</Link>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map(({ label, value, icon: Icon, tone, trend }) => <article key={label} className="panel p-5"><div className="flex items-start justify-between"><span className={`grid size-11 place-items-center rounded-2xl ${tone}`}><Icon className="size-5" /></span><span className="badge-gray"><ArrowUpRight className="size-3" />{trend}</span></div><p className="mt-6 text-xs font-bold uppercase tracking-[.08em] text-slate-400">{label}</p><p className="display mt-1 text-2xl font-extrabold text-ink">{value}</p></article>)}
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.55fr_.85fr]">
        <article className="panel min-w-0 p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3"><div><h3 className="display text-lg font-extrabold">{revenueMode.title}</h3><p className="mt-1 text-sm text-slate-500">Tổng {money(revenue.reduce((sum, item) => sum + item.revenue, 0))}</p></div><select className="h-9 rounded-xl border border-slate-200 bg-white px-2 text-xs font-bold text-slate-600" value={revenuePeriod} onChange={(event) => setRevenuePeriod(event.target.value)} aria-label="Khoảng thời gian biểu đồ doanh thu">{Object.entries(revenueModes).map(([value, mode]) => <option key={value} value={value}>{mode.label}</option>)}</select></div>
          <div className="mt-6 h-[285px] w-full">
            <ResponsiveContainer width="100%" height="100%"><AreaChart data={revenue} margin={{ left: 0, right: 6, top: 10, bottom: 0 }}><defs><linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#27a36b" stopOpacity={0.28} /><stop offset="1" stopColor="#27a36b" stopOpacity={0} /></linearGradient></defs><CartesianGrid vertical={false} strokeDasharray="3 5" /><XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#8b9690', fontSize: 11, fontWeight: 600 }} tickFormatter={(label) => formatRevenueLabel(label, revenuePeriod)} interval={revenuePeriod === 'day' ? 3 : revenuePeriod === 'month' ? 4 : 0} dy={9} /><Tooltip cursor={{ stroke: '#27a36b', strokeDasharray: '4 4' }} content={({ active, payload, label }) => active && payload?.length ? <div className="rounded-xl border border-slate-100 bg-white p-3 text-xs shadow-soft"><p className="font-bold text-slate-500">{formatRevenueLabel(label, revenuePeriod)}</p><p className="mt-1 text-sm font-extrabold text-brand-700">{money(payload[0].value)}</p></div> : null} /><Area type="monotone" dataKey="revenue" stroke="#168457" strokeWidth={3} fill="url(#revenueFill)" activeDot={{ r: 5, fill: '#f5b942', stroke: '#fff', strokeWidth: 3 }} /></AreaChart></ResponsiveContainer>
          </div>
        </article>

        <article className="panel p-5 sm:p-6"><div className="flex items-center justify-between"><div><h3 className="display text-lg font-extrabold">Bán chạy nhất</h3><p className="mt-1 text-sm text-slate-500">Theo số lượng hôm nay</p></div><Link className="icon-btn size-9" to="/statistics"><ChevronRight className="size-4" /></Link></div><div className="mt-5 space-y-1">{bestSellers.map((product, index) => <div key={product.productId} className="flex items-center gap-3 rounded-xl px-1 py-3"><span className={`grid size-9 place-items-center rounded-xl font-display text-sm font-extrabold ${index === 0 ? 'bg-citrus text-brand-900' : 'bg-slate-100 text-slate-500'}`}>{index + 1}</span><div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{product.productName}</p><p className="mt-0.5 text-xs text-slate-400">{product.productCode}</p></div><div className="text-right"><p className="text-sm font-extrabold">{product.quantitySold}</p><p className="text-[10px] text-slate-400">đã bán</p></div></div>)}</div></article>
      </section>

      <section className="grid gap-5 lg:grid-cols-[1.1fr_.9fr]">
        <article className="panel overflow-hidden"><div className="flex items-center justify-between border-b border-slate-100 p-5 sm:px-6"><div><h3 className="display text-lg font-extrabold">Cảnh báo tồn kho</h3><p className="mt-1 text-sm text-slate-500">Những sản phẩm cần xử lý sớm</p></div><Link to="/inventory" className="text-xs font-bold text-brand-600 hover:text-brand-700">Xem tất cả</Link></div><div className="divide-y divide-slate-100">{stockWarnings.map((item) => { const status = stockState(item.quantity); return <div key={item.id} className="flex items-center gap-4 px-5 py-4 sm:px-6">{item.imageUrl ? <img src={item.imageUrl} alt={item.name} className="size-11 rounded-xl bg-[#f7f4ed] object-cover" loading="lazy" /> : <span className="grid size-11 place-items-center rounded-xl bg-slate-100 text-slate-500"><PackageX className="size-5" /></span>}<div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{item.name}</p><p className="text-xs text-slate-400">{item.code} · {item.unit}</p></div><div className="text-right"><p className="font-display text-lg font-extrabold">{item.quantity}</p><span className={status.tone === 'red' ? 'badge-red' : 'badge-amber'}>{status.label}</span></div></div>})}</div></article>
        <article className="relative overflow-hidden rounded-[22px] bg-brand-900 p-6 text-white shadow-card"><div className="absolute -right-16 -top-16 size-48 rounded-full border-[45px] border-white/5" /><div className="relative"><span className="grid size-11 place-items-center rounded-2xl bg-citrus text-brand-900"><Clock3 className="size-5" /></span><h3 className="display mt-8 text-2xl font-extrabold">Tóm tắt vận hành</h3><p className="mt-2 max-w-sm text-sm leading-6 text-emerald-50/65">Khách hàng và đối tác của cửa hàng đang tăng trưởng ổn định.</p><div className="mt-7 grid grid-cols-3 gap-2"><div className="rounded-xl bg-white/[.07] p-3"><UsersRound className="size-4 text-citrus" /><p className="mt-3 text-xl font-extrabold">{dashboard.totalCustomers}</p><p className="text-[10px] text-emerald-100/50">Khách hàng</p></div><div className="rounded-xl bg-white/[.07] p-3"><Boxes className="size-4 text-citrus" /><p className="mt-3 text-xl font-extrabold">{dashboard.totalProducts}</p><p className="text-[10px] text-emerald-100/50">Sản phẩm</p></div><div className="rounded-xl bg-white/[.07] p-3"><CircleDollarSign className="size-4 text-citrus" /><p className="mt-3 text-xl font-extrabold">{shortMoney(dashboard.revenueToday)}</p><p className="text-[10px] text-emerald-100/50">Doanh thu</p></div></div></div></article>
      </section>
    </div>
  )
}
