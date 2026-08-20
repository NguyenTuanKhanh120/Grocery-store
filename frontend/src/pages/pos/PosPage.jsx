import { useEffect, useMemo, useState } from 'react'
import { Banknote, Barcode, Check, ChevronDown, CreditCard, Minus, Plus, Receipt, Search, ShoppingBasket, Trash2, UserRound, WalletCards } from 'lucide-react'
import api from '../../api/api'
import Modal from '../../components/Modal'
import { useToast } from '../../components/Toast'
import { categoriesDemo, customersDemo, productsDemo } from '../../data/demo'
import { useAuth } from '../../services/AuthContext'
import { money } from '../../utils/format'

export default function PosPage() {
  const { session } = useAuth()
  const toast = useToast()
  const [products, setProducts] = useState(productsDemo)
  const [categories, setCategories] = useState(categoriesDemo)
  const [customers, setCustomers] = useState(customersDemo)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [cart, setCart] = useState([])
  const [customerId, setCustomerId] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('CASH')
  const [paying, setPaying] = useState(false)
  const [receipt, setReceipt] = useState(null)

  useEffect(() => {
    if (session?.demo) return
    Promise.all([
      api.get('/products?pageSize=100&status=ACTIVE'),
      api.get('/categories'),
      api.get('/customers'),
    ])
      .then(([productResponse, categoryResponse, customerResponse]) => {
        setProducts(productResponse.data.items || [])
        setCategories(categoryResponse.data.filter((item) => item.status === 'ACTIVE'))
        setCustomers(customerResponse.data)
      })
      .catch(() => {})
  }, [session?.demo])

  const filtered = useMemo(() => products.filter((product) => (!query || `${product.name} ${product.code} ${product.barcode}`.toLowerCase().includes(query.toLowerCase())) && (!category || product.categoryId === category)), [products, query, category])
  const total = cart.reduce((sum, item) => sum + item.sellingPrice * item.cartQuantity, 0)
  const itemCount = cart.reduce((sum, item) => sum + item.cartQuantity, 0)

  const add = (product) => {
    if (product.quantity <= 0) return toast('Sản phẩm đã hết hàng', 'error')
    setCart((current) => {
      const existing = current.find((item) => item.id === product.id)
      if (existing && existing.cartQuantity >= product.quantity) { toast('Đã đạt số lượng tồn kho tối đa', 'error'); return current }
      return existing ? current.map((item) => item.id === product.id ? { ...item, cartQuantity: item.cartQuantity + 1 } : item) : [...current, { ...product, cartQuantity: 1 }]
    })
  }
  const changeQuantity = (id, change) => setCart((current) => current.map((item) => item.id === id ? { ...item, cartQuantity: Math.min(item.quantity, Math.max(0, item.cartQuantity + change)) } : item).filter((item) => item.cartQuantity > 0))
  const checkout = async () => {
    if (!cart.length) return toast('Giỏ hàng đang trống', 'error')
    setPaying(true)
    const payload = { customerId: customerId || null, paymentMethod, items: cart.map((item) => ({ productId: item.id, quantity: item.cartQuantity })) }
    try {
      let invoice
      if (session?.demo) invoice = { id: `demo-${Date.now()}`, invoiceCode: `HD${Date.now().toString().slice(-10)}`, totalAmount: total, paymentMethod, customer: customers.find((item) => item.id === customerId) || null, items: cart.map((item) => ({ ...item, productName: item.name, quantity: item.cartQuantity, price: item.sellingPrice, subtotal: item.sellingPrice * item.cartQuantity })), createdAt: new Date().toISOString() }
      else invoice = (await api.post('/invoices', payload)).data
      setReceipt(invoice); setCart([]); setCustomerId(''); toast('Thanh toán thành công')
    } catch (error) { toast(error.response?.data?.message || 'Không thể tạo hóa đơn', 'error') }
    finally { setPaying(false) }
  }

  return (
    <div className="-m-4 grid min-h-[calc(100vh-72px)] bg-slate-100/60 sm:-m-7 lg:-m-9 xl:grid-cols-[1fr_430px]">
      <section className="min-w-0 p-4 sm:p-6 lg:p-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end"><div><p className="text-sm font-bold text-brand-600">Điểm bán hàng</p><h2 className="page-title">Chọn sản phẩm</h2></div><div className="flex items-center gap-2 rounded-xl bg-brand-100 px-3 py-2 text-sm font-bold text-brand-700 xl:hidden"><ShoppingBasket className="size-4" /> {itemCount} sản phẩm · {money(total)}</div></div>
        <label className="relative mt-5 block"><Search className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-slate-400" /><input className="h-13 w-full rounded-2xl border border-slate-200 bg-white py-3.5 pl-12 pr-4 text-sm shadow-sm outline-none" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Tìm theo tên, mã hoặc quét barcode..." autoFocus /><kbd className="absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-lg bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-400 sm:block">F2</kbd></label>
        <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1"><button onClick={() => setCategory('')} className={`whitespace-nowrap rounded-xl px-4 py-2 text-xs font-bold transition ${!category ? 'bg-brand-900 text-white' : 'border border-slate-200 bg-white text-slate-600 hover:bg-brand-50'}`}>Tất cả</button>{categories.map((item) => <button key={item.id} onClick={() => setCategory(item.id)} className={`whitespace-nowrap rounded-xl px-4 py-2 text-xs font-bold transition ${category === item.id ? 'bg-brand-900 text-white' : 'border border-slate-200 bg-white text-slate-600 hover:bg-brand-50'}`}>{item.name}</button>)}</div>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">{filtered.map((product) => { const inCart = cart.find((item) => item.id === product.id)?.cartQuantity || 0; return <button key={product.id} onClick={() => add(product)} disabled={product.quantity === 0} className="group relative min-h-44 overflow-hidden rounded-2xl border border-slate-200 bg-white p-3 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-card disabled:opacity-55 disabled:hover:translate-y-0">{product.imageUrl ? <img src={product.imageUrl} alt={product.name} className="h-28 w-full rounded-xl bg-[#f7f4ed] object-cover" loading="lazy" /> : <span className="grid h-28 w-full place-items-center rounded-xl bg-brand-50 text-brand-700 transition group-hover:bg-brand-100"><Barcode className="size-7" /></span>}{inCart > 0 && <span className="absolute right-3 top-3 grid size-7 place-items-center rounded-full bg-citrus text-xs font-extrabold text-brand-900 shadow-sm">{inCart}</span>}<p className="mt-3 line-clamp-2 text-sm font-bold leading-5">{product.name}</p><p className="mt-1 text-[11px] text-slate-400">{product.code} · còn {product.quantity}</p><div className="mt-3 flex items-end justify-between"><p className="font-display text-base font-extrabold text-brand-700">{money(product.sellingPrice)}</p><span className="grid size-7 place-items-center rounded-lg bg-slate-100 text-slate-500 group-hover:bg-brand-600 group-hover:text-white"><Plus className="size-4" /></span></div>{product.quantity === 0 && <span className="absolute inset-x-3 bottom-3 rounded-lg bg-rose-50 py-1 text-center text-[10px] font-bold uppercase text-rose-600">Hết hàng</span>}</button>})}</div>
      </section>

      <aside className="border-l border-slate-200 bg-white p-4 sm:p-6 xl:sticky xl:top-[72px] xl:h-[calc(100vh-72px)] xl:overflow-y-auto">
        <div className="flex items-center justify-between"><div><p className="text-xs font-bold uppercase tracking-[.1em] text-slate-400">Đơn hàng hiện tại</p><h3 className="display mt-1 text-xl font-extrabold">Giỏ hàng <span className="text-brand-600">({itemCount})</span></h3></div><button className="btn-ghost px-2 text-xs text-rose-500 hover:bg-rose-50" onClick={() => setCart([])} disabled={!cart.length}>Xóa tất cả</button></div>
        <div className="mt-5 min-h-48 space-y-2">{cart.length === 0 ? <div className="grid min-h-56 place-items-center rounded-2xl border border-dashed border-slate-200 text-center"><div><span className="mx-auto grid size-12 place-items-center rounded-2xl bg-slate-100 text-slate-400"><ShoppingBasket className="size-6" /></span><p className="mt-3 text-sm font-bold">Giỏ hàng đang trống</p><p className="mt-1 text-xs text-slate-400">Chọn sản phẩm để bắt đầu</p></div></div> : cart.map((item) => <div key={item.id} className="rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5"><div className="flex gap-3">{item.imageUrl ? <img src={item.imageUrl} alt={item.name} className="size-11 shrink-0 rounded-xl bg-white object-cover shadow-sm" /> : <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white text-brand-700 shadow-sm"><Barcode className="size-4" /></span>}<div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{item.name}</p><p className="mt-0.5 text-xs font-semibold text-brand-600">{money(item.sellingPrice)}</p></div><button className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-500" onClick={() => setCart((current) => current.filter((product) => product.id !== item.id))}><Trash2 className="size-4" /></button></div><div className="mt-3 flex items-center justify-between"><div className="flex items-center rounded-xl border border-slate-200 bg-white"><button className="p-2 text-slate-500" onClick={() => changeQuantity(item.id, -1)}><Minus className="size-3.5" /></button><span className="min-w-8 text-center text-sm font-extrabold">{item.cartQuantity}</span><button className="p-2 text-slate-500" onClick={() => changeQuantity(item.id, 1)}><Plus className="size-3.5" /></button></div><p className="font-display text-base font-extrabold">{money(item.sellingPrice * item.cartQuantity)}</p></div></div>)}</div>
        <div className="mt-6 space-y-4 border-t border-dashed border-slate-200 pt-5"><label className="block"><span className="field-label">Khách hàng</span><span className="relative block"><UserRound className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" /><select className="field appearance-none pl-10 pr-9" value={customerId} onChange={(event) => setCustomerId(event.target.value)}><option value="">Khách lẻ</option>{customers.map((customer) => <option key={customer.id} value={customer.id}>{customer.name} · {customer.phone}</option>)}</select><ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" /></span></label><div><span className="field-label">Phương thức thanh toán</span><div className="grid grid-cols-2 gap-2"><button onClick={() => setPaymentMethod('CASH')} className={`flex items-center gap-2 rounded-xl border p-3 text-left text-xs font-bold transition ${paymentMethod === 'CASH' ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-slate-200 text-slate-500'}`}><span className={`grid size-8 place-items-center rounded-lg ${paymentMethod === 'CASH' ? 'bg-brand-600 text-white' : 'bg-slate-100'}`}><Banknote className="size-4" /></span>Tiền mặt{paymentMethod === 'CASH' && <Check className="ml-auto size-4" />}</button><button onClick={() => setPaymentMethod('BANK_TRANSFER')} className={`flex items-center gap-2 rounded-xl border p-3 text-left text-xs font-bold transition ${paymentMethod === 'BANK_TRANSFER' ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-slate-200 text-slate-500'}`}><span className={`grid size-8 place-items-center rounded-lg ${paymentMethod === 'BANK_TRANSFER' ? 'bg-brand-600 text-white' : 'bg-slate-100'}`}><CreditCard className="size-4" /></span>Chuyển khoản{paymentMethod === 'BANK_TRANSFER' && <Check className="ml-auto size-4" />}</button></div></div></div>
        <div className="mt-6 rounded-2xl bg-brand-900 p-5 text-white"><div className="flex items-center justify-between text-sm text-emerald-100/65"><span>Tạm tính</span><span>{money(total)}</span></div><div className="mt-2 flex items-center justify-between text-sm text-emerald-100/65"><span>Giảm giá</span><span>0 ₫</span></div><div className="my-4 border-t border-dashed border-white/15" /><div className="flex items-end justify-between"><span className="text-sm font-bold">Tổng thanh toán</span><span className="display text-2xl font-extrabold text-citrus">{money(total)}</span></div><button className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-citrus text-sm font-extrabold text-brand-900 transition hover:bg-amber-300 disabled:opacity-50" onClick={checkout} disabled={!cart.length || paying}><WalletCards className="size-5" />{paying ? 'Đang thanh toán...' : 'Thanh toán'}</button></div>
      </aside>

      <Modal open={!!receipt} onClose={() => setReceipt(null)} title="Thanh toán thành công" description={`Hóa đơn ${receipt?.invoiceCode || ''}`}><div className="text-center"><span className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-50 text-emerald-600"><Check className="size-8" strokeWidth={3} /></span><p className="display mt-5 text-3xl font-extrabold text-brand-700">{money(receipt?.totalAmount)}</p><p className="mt-2 text-sm text-slate-500">{receipt?.customer?.name || 'Khách lẻ'} · {receipt?.paymentMethod === 'CASH' ? 'Tiền mặt' : 'Chuyển khoản'}</p><div className="mt-6 grid grid-cols-2 gap-2"><button className="btn-secondary" onClick={() => window.print()}><Receipt className="size-4" /> In hóa đơn</button><button className="btn-primary" onClick={() => setReceipt(null)}>Đơn mới</button></div></div></Modal>
    </div>
  )
}
