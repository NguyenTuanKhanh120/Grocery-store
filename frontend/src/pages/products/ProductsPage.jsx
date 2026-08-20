import { useEffect, useMemo, useState } from 'react'
import { Barcode, ChevronLeft, ChevronRight, ImagePlus, Pencil, Plus, Search, SlidersHorizontal, Trash2, X } from 'lucide-react'
import api from '../../api/api'
import Modal from '../../components/Modal'
import { EmptyState, PageLoading } from '../../components/PageStates'
import { useToast } from '../../components/Toast'
import { categoriesDemo, productsDemo } from '../../data/demo'
import { useAuth } from '../../services/AuthContext'
import { money, stockState } from '../../utils/format'

const emptyForm = { code: '', name: '', categoryId: 'cat1', purchasePrice: 0, sellingPrice: 0, quantity: 0, unit: 'Cái', barcode: '', imageUrl: '', description: '', status: 'ACTIVE' }

export default function ProductsPage() {
  const { session, user } = useAuth()
  const toast = useToast()
  const [products, setProducts] = useState(productsDemo)
  const [categories, setCategories] = useState(categoriesDemo)
  const [loading, setLoading] = useState(!session?.demo)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [stock, setStock] = useState('')
  const [page, setPage] = useState(1)
  const [modal, setModal] = useState({ open: false, item: null })
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const pageSize = 7

  useEffect(() => {
    if (session?.demo) return
    setLoading(true)
    Promise.all([api.get('/products?pageSize=100'), api.get('/categories')])
      .then(([productResponse, categoryResponse]) => { setProducts(productResponse.data.items || []); setCategories(categoryResponse.data) })
      .catch(() => { setProducts(productsDemo); setCategories(categoriesDemo) })
      .finally(() => setLoading(false))
  }, [session?.demo])

  const filtered = useMemo(() => products.filter((product) => {
    const matchesQuery = !query || `${product.name} ${product.code} ${product.barcode}`.toLowerCase().includes(query.toLowerCase())
    const matchesCategory = !category || product.categoryId === category
    const matchesStock = !stock || (stock === 'available' && product.quantity > 10) || (stock === 'low' && product.quantity > 0 && product.quantity <= 10) || (stock === 'out' && product.quantity === 0)
    return matchesQuery && matchesCategory && matchesStock
  }), [products, query, category, stock])
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const visible = filtered.slice((page - 1) * pageSize, page * pageSize)
  const categoryName = (id) => categories.find((item) => item.id === id)?.name || 'Chưa phân loại'

  const openForm = (item = null) => { setForm(item ? { ...emptyForm, ...item } : { ...emptyForm, categoryId: categories[0]?.id || '' }); setModal({ open: true, item }) }
  const selectImage = (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) return toast('Vui lòng chọn đúng tệp hình ảnh', 'error')
    if (file.size > 2 * 1024 * 1024) return toast('Ảnh sản phẩm không được lớn hơn 2 MB', 'error')
    const reader = new FileReader()
    reader.onload = () => setForm((current) => ({ ...current, imageUrl: reader.result }))
    reader.readAsDataURL(file)
  }
  const save = async (event) => {
    event.preventDefault(); setSaving(true)
    try {
      let saved
      if (session?.demo) saved = { ...modal.item, ...form, id: modal.item?.id || `p-${Date.now()}`, updatedAt: new Date().toISOString() }
      else saved = (modal.item ? await api.put(`/products/${modal.item.id}`, form) : await api.post('/products', form)).data
      setProducts((current) => modal.item ? current.map((item) => item.id === modal.item.id ? saved : item) : [saved, ...current])
      setModal({ open: false, item: null }); toast(`${modal.item ? 'Cập nhật' : 'Thêm'} sản phẩm thành công`)
    } catch (error) { toast(error.response?.data?.message || 'Không thể lưu sản phẩm', 'error') }
    finally { setSaving(false) }
  }
  const remove = async (item) => {
    if (!window.confirm(`Xóa sản phẩm ${item.name}?`)) return
    try { if (!session?.demo) await api.delete(`/products/${item.id}`); setProducts((current) => current.filter((product) => product.id !== item.id)); toast('Đã xóa sản phẩm') }
    catch (error) { toast(error.response?.data?.message || 'Không thể xóa sản phẩm', 'error') }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><h2 className="page-title">Sản phẩm</h2><p className="page-copy">Quản lý giá bán, mã vạch và số lượng tồn của {products.length} sản phẩm.</p></div>{user?.role === 'ADMIN' && <button className="btn-primary" onClick={() => openForm()}><Plus className="size-4" /> Thêm sản phẩm</button>}</div>
      <section className="panel p-4 sm:p-5"><div className="grid gap-3 md:grid-cols-[1fr_220px_180px]"><label className="relative"><Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" /><input className="field pl-10" value={query} onChange={(event) => { setQuery(event.target.value); setPage(1) }} placeholder="Tên, mã sản phẩm hoặc barcode..." /></label><label className="relative"><SlidersHorizontal className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" /><select className="field pl-10" value={category} onChange={(event) => { setCategory(event.target.value); setPage(1) }}><option value="">Tất cả danh mục</option>{categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label><select className="field" value={stock} onChange={(event) => { setStock(event.target.value); setPage(1) }}><option value="">Tất cả tồn kho</option><option value="available">Còn hàng</option><option value="low">Sắp hết</option><option value="out">Hết hàng</option></select></div></section>
      {loading ? <PageLoading /> : visible.length === 0 ? <EmptyState title="Không tìm thấy sản phẩm" copy="Thử thay đổi từ khóa hoặc bộ lọc đang chọn." /> : <div className="table-wrap overflow-x-auto"><table className="data-table min-w-[1000px]"><thead><tr><th>Sản phẩm</th><th>Danh mục</th><th>Giá nhập</th><th>Giá bán</th><th>Tồn kho</th><th>Trạng thái</th>{user?.role === 'ADMIN' && <th className="text-right">Thao tác</th>}</tr></thead><tbody>{visible.map((product) => { const status = stockState(product.quantity); return <tr key={product.id}><td><div className="flex items-center gap-3">{product.imageUrl ? <img src={product.imageUrl} alt={product.name} className="size-12 rounded-xl border border-slate-100 bg-[#f7f4ed] object-cover" loading="lazy" /> : <span className="grid size-12 place-items-center rounded-xl bg-brand-50 text-brand-700"><Barcode className="size-5" /></span>}<div><p className="font-bold">{product.name}</p><p className="mt-0.5 text-xs text-slate-400">{product.code} · {product.barcode || 'Chưa có barcode'}</p></div></div></td><td><span className="badge-gray">{product.categoryName || categoryName(product.categoryId)}</span></td><td className="text-slate-500">{money(product.purchasePrice)}</td><td className="font-bold">{money(product.sellingPrice)}</td><td><b className="font-display text-base">{product.quantity}</b> <span className="text-xs text-slate-400">{product.unit}</span></td><td><span className={status.tone === 'red' ? 'badge-red' : status.tone === 'amber' ? 'badge-amber' : 'badge-green'}>{status.label}</span></td>{user?.role === 'ADMIN' && <td><div className="flex justify-end gap-2"><button className="icon-btn size-9" onClick={() => openForm(product)}><Pencil className="size-4" /></button><button className="icon-btn size-9 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600" onClick={() => remove(product)}><Trash2 className="size-4" /></button></div></td>}</tr>})}</tbody></table></div>}
      <div className="flex items-center justify-between"><p className="text-xs text-slate-400">Hiển thị {visible.length} / {filtered.length} sản phẩm</p><div className="flex items-center gap-2"><button className="icon-btn" disabled={page === 1} onClick={() => setPage((value) => value - 1)}><ChevronLeft className="size-4" /></button><span className="grid size-10 place-items-center rounded-xl bg-brand-900 text-sm font-bold text-white">{page}</span><button className="icon-btn" disabled={page >= totalPages} onClick={() => setPage((value) => value + 1)}><ChevronRight className="size-4" /></button></div></div>
      <Modal open={modal.open} onClose={() => setModal({ open: false, item: null })} title={`${modal.item ? 'Cập nhật' : 'Thêm'} sản phẩm`} description="Thông tin giá, hình ảnh và tồn kho sẽ được dùng trong giao dịch." size="lg"><form onSubmit={save}><div className="grid gap-4 sm:grid-cols-2"><div className="sm:col-span-2"><span className="field-label">Ảnh sản phẩm</span><div className="flex items-center gap-4 rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 p-3">{form.imageUrl ? <div className="relative shrink-0"><img src={form.imageUrl} alt="Xem trước sản phẩm" className="size-24 rounded-xl bg-[#f7f4ed] object-cover" /><button type="button" onClick={() => setForm({ ...form, imageUrl: '' })} className="absolute -right-2 -top-2 grid size-7 place-items-center rounded-full bg-white text-slate-500 shadow-md" aria-label="Xóa ảnh"><X className="size-4" /></button></div> : <span className="grid size-24 shrink-0 place-items-center rounded-xl bg-white text-slate-300"><ImagePlus className="size-7" /></span>}<div><p className="text-sm font-bold text-slate-700">Chọn ảnh dễ nhận biết sản phẩm</p><p className="mt-1 text-xs text-slate-400">PNG, JPG hoặc WEBP, tối đa 2 MB.</p><label className="btn-secondary mt-3 inline-flex cursor-pointer"><ImagePlus className="size-4" /> {form.imageUrl ? 'Đổi ảnh' : 'Chọn ảnh'}<input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={selectImage} /></label></div></div></div><Field label="Mã sản phẩm *"><input className="field" value={form.code} onChange={(event) => setForm({ ...form, code: event.target.value })} required /></Field><Field label="Tên sản phẩm *"><input className="field" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required /></Field><Field label="Danh mục *"><select className="field" value={form.categoryId} onChange={(event) => setForm({ ...form, categoryId: event.target.value })}>{categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></Field><Field label="Đơn vị *"><input className="field" value={form.unit} onChange={(event) => setForm({ ...form, unit: event.target.value })} required /></Field><Field label="Giá nhập"><input className="field" type="number" min="0" value={form.purchasePrice} onChange={(event) => setForm({ ...form, purchasePrice: Number(event.target.value) })} /></Field><Field label="Giá bán *"><input className="field" type="number" min="1" value={form.sellingPrice} onChange={(event) => setForm({ ...form, sellingPrice: Number(event.target.value) })} required /></Field><Field label="Số lượng"><input className="field" type="number" min="0" value={form.quantity} onChange={(event) => setForm({ ...form, quantity: Number(event.target.value) })} /></Field><Field label="Mã vạch"><input className="field" value={form.barcode} onChange={(event) => setForm({ ...form, barcode: event.target.value })} /></Field><Field label="Trạng thái"><select className="field" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}><option value="ACTIVE">Đang bán</option><option value="INACTIVE">Tạm ngưng</option></select></Field><Field label="Mô tả"><input className="field" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></Field></div><div className="mt-6 flex justify-end gap-2"><button type="button" className="btn-secondary" onClick={() => setModal({ open: false, item: null })}>Hủy</button><button className="btn-primary" disabled={saving}>{saving ? 'Đang lưu...' : 'Lưu sản phẩm'}</button></div></form></Modal>
    </div>
  )
}

function Field({ label, children }) { return <label className="block"><span className="field-label">{label}</span>{children}</label> }
