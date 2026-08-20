import { useEffect, useMemo, useState } from 'react'
import { ArchiveRestore, Minus, PackagePlus, Plus, Search, Trash2, Truck } from 'lucide-react'
import api from '../../api/api'
import Modal from '../../components/Modal'
import { EmptyState, PageLoading } from '../../components/PageStates'
import { useToast } from '../../components/Toast'
import { productsDemo, suppliersDemo } from '../../data/demo'
import { useAuth } from '../../services/AuthContext'
import { dateTime, money } from '../../utils/format'

const importsDemo = [
  { id: 'im1', importCode: 'PN260812091202', supplier: { id: 's1', name: suppliersDemo[0].name }, employee: { name: 'Nguyễn Minh Anh' }, totalAmount: 8450000, createdAt: '2026-08-12T09:12:02Z', items: [{ productId: 'p1', productName: 'Coca Cola 330ml', quantity: 500, purchasePrice: 7000, subtotal: 3500000 }] },
  { id: 'im2', importCode: 'PN260810143015', supplier: { id: 's2', name: suppliersDemo[1].name }, employee: { name: 'Nguyễn Minh Anh' }, totalAmount: 3600000, createdAt: '2026-08-10T14:30:15Z', items: [{ productId: 'p3', productName: 'Mì Hảo Hảo', quantity: 1200, purchasePrice: 3000, subtotal: 3600000 }] },
]

export default function ImportsPage() {
  const { session } = useAuth(); const toast = useToast()
  const [imports, setImports] = useState(importsDemo); const [suppliers, setSuppliers] = useState(suppliersDemo); const [products, setProducts] = useState(productsDemo)
  const [loading, setLoading] = useState(!session?.demo); const [query, setQuery] = useState(''); const [open, setOpen] = useState(false); const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ supplierId: '', note: '', items: [{ productId: '', quantity: 1 }] })
  useEffect(() => {
    if (session?.demo) return
    setLoading(true)
    Promise.all([api.get('/import-orders'), api.get('/suppliers'), api.get('/products?pageSize=100')])
      .then(([importResponse, supplierResponse, productResponse]) => {
        const supplierItems = supplierResponse.data || []
        const productItems = productResponse.data.items || []
        setImports(importResponse.data)
        setSuppliers(supplierItems)
        setProducts(productItems)
        setForm({
          supplierId: supplierItems[0]?.id || '',
          note: '',
          items: [{ productId: productItems[0]?.id || '', quantity: 1 }],
        })
      })
      .catch(() => toast('Không thể tải dữ liệu nhập kho', 'error'))
      .finally(() => setLoading(false))
  }, [session?.demo, toast])
  const filtered = useMemo(() => imports.filter((item) => !query || `${item.importCode} ${item.supplier?.name}`.toLowerCase().includes(query.toLowerCase())), [imports, query])
  const updateItem = (index, patch) => setForm((current) => ({ ...current, items: current.items.map((item, itemIndex) => itemIndex === index ? { ...item, ...patch } : item) }))
  const estimatedTotal = form.items.reduce((sum, item) => sum + (products.find((product) => product.id === item.productId)?.purchasePrice || 0) * Number(item.quantity || 0), 0)
  const openImportForm = () => {
    if (!suppliers.length) return toast('Vui lòng thêm nhà cung cấp trước khi nhập kho', 'error')
    if (!products.length) return toast('Vui lòng thêm sản phẩm trước khi nhập kho', 'error')
    setForm({ supplierId: suppliers[0].id, note: '', items: [{ productId: products[0].id, quantity: 1 }] })
    setOpen(true)
  }
  const save = async (event) => { event.preventDefault(); if (!form.supplierId || form.items.some((item) => !item.productId)) return toast('Vui lòng chọn đầy đủ nhà cung cấp và sản phẩm', 'error'); setSaving(true); try { let saved; if (session?.demo) { const supplier = suppliers.find((item) => item.id === form.supplierId); saved = { id: `im-${Date.now()}`, importCode: `PN${Date.now().toString().slice(-10)}`, supplier, employee: { name: 'Nguyễn Minh Anh' }, totalAmount: estimatedTotal, createdAt: new Date().toISOString(), items: form.items.map((item) => { const product = products.find((value) => value.id === item.productId); return { ...item, productName: product.name, purchasePrice: product.purchasePrice, subtotal: product.purchasePrice * item.quantity } }) } } else saved = (await api.post('/import-orders', form)).data; setImports((current) => [saved, ...current]); setOpen(false); toast('Tạo phiếu nhập thành công') } catch (error) { toast(error.response?.data?.message || 'Không thể tạo phiếu nhập', 'error') } finally { setSaving(false) } }
  return <div className="space-y-6"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><h2 className="page-title">Nhập kho</h2><p className="page-copy">Ghi nhận hàng nhập và tự động cập nhật số lượng tồn.</p></div><button className="btn-primary" onClick={openImportForm}><PackagePlus className="size-4" /> Tạo phiếu nhập</button></div><section className="panel p-4 sm:p-5"><label className="relative block max-w-lg"><Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" /><input className="field pl-10" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Tìm mã phiếu hoặc nhà cung cấp..." /></label></section>{loading ? <PageLoading /> : filtered.length === 0 ? <EmptyState title="Chưa có phiếu nhập" /> : <div className="table-wrap overflow-x-auto"><table className="data-table min-w-[800px]"><thead><tr><th>Mã phiếu</th><th>Nhà cung cấp</th><th>Sản phẩm</th><th>Người nhập</th><th>Thời gian</th><th className="text-right">Tổng tiền</th></tr></thead><tbody>{filtered.map((item) => <tr key={item.id}><td><span className="font-bold text-brand-700">{item.importCode}</span></td><td><div className="flex items-center gap-2"><Truck className="size-4 text-slate-400" /><span className="font-semibold">{item.supplier?.name}</span></div></td><td>{item.items?.reduce((sum, value) => sum + value.quantity, 0)} đơn vị</td><td>{item.employee?.name}</td><td className="text-slate-500">{dateTime(item.createdAt)}</td><td className="text-right font-display font-extrabold">{money(item.totalAmount)}</td></tr>)}</tbody></table></div>}
  <Modal open={open} onClose={() => setOpen(false)} title="Tạo phiếu nhập" description="Giá nhập được lấy từ thông tin sản phẩm." size="lg"><form onSubmit={save} className="space-y-5"><label className="block"><span className="field-label">Nhà cung cấp *</span><select className="field" value={form.supplierId} onChange={(event) => setForm({ ...form, supplierId: event.target.value })}>{suppliers.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label><div><div className="mb-2 flex items-center justify-between"><span className="field-label mb-0">Sản phẩm nhập *</span><button type="button" className="btn-ghost min-h-8 px-2 text-xs text-brand-600" onClick={() => setForm({ ...form, items: [...form.items, { productId: products[0]?.id || '', quantity: 1 }] })}><Plus className="size-3" /> Thêm dòng</button></div><div className="space-y-2">{form.items.map((item, index) => <div key={index} className="grid grid-cols-[1fr_100px_38px] gap-2"><select className="field" value={item.productId} onChange={(event) => updateItem(index, { productId: event.target.value })}>{products.map((product) => <option key={product.id} value={product.id}>{product.code} · {product.name}</option>)}</select><input className="field" type="number" min="1" value={item.quantity} onChange={(event) => updateItem(index, { quantity: Number(event.target.value) })} /><button type="button" className="icon-btn" disabled={form.items.length === 1} onClick={() => setForm({ ...form, items: form.items.filter((_, itemIndex) => itemIndex !== index) })}><Trash2 className="size-4" /></button></div>)}</div></div><label className="block"><span className="field-label">Ghi chú</span><textarea className="field min-h-20 py-3" value={form.note} onChange={(event) => setForm({ ...form, note: event.target.value })} /></label><div className="flex items-center justify-between rounded-2xl bg-brand-50 p-4"><span className="text-sm font-bold text-brand-700">Tổng dự kiến</span><span className="display text-xl font-extrabold text-brand-900">{money(estimatedTotal)}</span></div><div className="flex justify-end gap-2"><button type="button" className="btn-secondary" onClick={() => setOpen(false)}>Hủy</button><button className="btn-primary" disabled={saving}>{saving ? 'Đang tạo...' : 'Hoàn tất nhập kho'}</button></div></form></Modal></div>
}
