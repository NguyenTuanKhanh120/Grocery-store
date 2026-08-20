import { useEffect, useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import api from '../api/api'
import { useAuth } from '../services/AuthContext'
import { useToast } from './Toast'
import Modal from './Modal'
import { EmptyState, PageLoading } from './PageStates'

export default function ResourcePage({ title, copy, endpoint, fallback, columns, fields, singular, readOnly = false, deleteLabel = 'Xóa' }) {
  const { session } = useAuth()
  const toast = useToast()
  const [items, setItems] = useState(fallback)
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(!session?.demo)
  const [modal, setModal] = useState({ open: false, item: null })
  const [form, setForm] = useState({})
  const [saving, setSaving] = useState(false)
  const [page, setPage] = useState(1)
  const pageSize = 8

  const load = () => {
    if (session?.demo) return
    setLoading(true)
    api.get(endpoint).then(({ data }) => setItems(data.items || data)).catch(() => setItems(fallback)).finally(() => setLoading(false))
  }
  useEffect(load, [endpoint, session?.demo])

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return items
    return items.filter((item) => Object.values(item).some((value) => String(value ?? '').toLowerCase().includes(term)))
  }, [items, query])
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const visible = filtered.slice((page - 1) * pageSize, page * pageSize)

  const openForm = (item = null) => {
    const initial = {}
    fields.forEach((field) => { initial[field.name] = item?.[field.name] ?? field.defaultValue ?? '' })
    setForm(initial); setModal({ open: true, item })
  }

  const save = async (event) => {
    event.preventDefault(); setSaving(true)
    try {
      const payload = { ...form }
      if (modal.item && payload.password === '') delete payload.password
      let saved
      if (!session?.demo) {
        const response = modal.item ? await api.put(`${endpoint}/${modal.item.id}`, payload) : await api.post(endpoint, payload)
        saved = response.data
      } else saved = { ...modal.item, ...payload, id: modal.item?.id || `demo-${Date.now()}`, createdAt: new Date().toISOString() }
      setItems((current) => modal.item ? current.map((item) => item.id === modal.item.id ? saved : item) : [saved, ...current])
      setModal({ open: false, item: null }); toast(`${modal.item ? 'Cập nhật' : 'Thêm'} ${singular.toLowerCase()} thành công`)
    } catch (error) { toast(error.response?.data?.message || 'Không thể lưu dữ liệu', 'error') }
    finally { setSaving(false) }
  }

  const remove = async (item) => {
    if (!window.confirm(`${deleteLabel} ${item.name || item.fullName || item.username}?`)) return
    try {
      if (!session?.demo) await api.delete(`${endpoint}/${item.id}`)
      if (deleteLabel === 'Khóa / mở') setItems((current) => current.map((currentItem) => currentItem.id === item.id ? { ...currentItem, status: currentItem.status === 'LOCKED' ? 'ACTIVE' : 'LOCKED' } : currentItem))
      else setItems((current) => current.filter((currentItem) => currentItem.id !== item.id))
      toast(`${deleteLabel} thành công`)
    } catch (error) { toast(error.response?.data?.message || 'Không thể thực hiện thao tác', 'error') }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><h2 className="page-title">{title}</h2><p className="page-copy">{copy}</p></div>{!readOnly && <button className="btn-primary" onClick={() => openForm()}><Plus className="size-4" /> Thêm {singular.toLowerCase()}</button>}</div>
      <section className="panel p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center"><label className="relative block max-w-lg flex-1"><Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" /><input className="field pl-10" value={query} onChange={(event) => { setQuery(event.target.value); setPage(1) }} placeholder={`Tìm ${singular.toLowerCase()}...`} /></label><span className="text-xs font-semibold text-slate-400">{filtered.length} kết quả</span></div>
      </section>
      {loading ? <PageLoading /> : visible.length === 0 ? <EmptyState title={`Chưa có ${singular.toLowerCase()}`} action={!readOnly && <button className="btn-primary" onClick={() => openForm()}><Plus className="size-4" /> Thêm mới</button>} /> : <div className="table-wrap overflow-x-auto"><table className="data-table min-w-[760px]"><thead><tr>{columns.map((column) => <th key={column.key}>{column.label}</th>)}{!readOnly && <th className="w-28 text-right">Thao tác</th>}</tr></thead><tbody>{visible.map((item) => <tr key={item.id}>{columns.map((column) => <td key={column.key}>{column.render ? column.render(item) : item[column.key] || '—'}</td>)}{!readOnly && <td><div className="flex justify-end gap-2"><button className="icon-btn size-9" onClick={() => openForm(item)} aria-label={`Sửa ${singular}`}><Pencil className="size-4" /></button><button className="icon-btn size-9 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600" onClick={() => remove(item)} aria-label={deleteLabel}><Trash2 className="size-4" /></button></div></td>}</tr>)}</tbody></table></div>}
      {filtered.length > pageSize && <div className="flex items-center justify-between"><p className="text-xs text-slate-400">Trang {page} / {totalPages}</p><div className="flex gap-2"><button className="icon-btn" disabled={page === 1} onClick={() => setPage((value) => value - 1)}><ChevronLeft className="size-4" /></button><button className="icon-btn" disabled={page === totalPages} onClick={() => setPage((value) => value + 1)}><ChevronRight className="size-4" /></button></div></div>}

      <Modal open={modal.open} onClose={() => setModal({ open: false, item: null })} title={`${modal.item ? 'Cập nhật' : 'Thêm'} ${singular.toLowerCase()}`} description="Các trường có dấu * là bắt buộc.">
        <form onSubmit={save} className="space-y-4">
          {fields.map((field) => <label key={field.name} className="block"><span className="field-label">{field.label}{(field.required || (!modal.item && field.requiredNew)) && ' *'}</span>{field.type === 'select' ? <select className="field" value={form[field.name] ?? ''} onChange={(event) => setForm({ ...form, [field.name]: event.target.value })}>{field.options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select> : field.type === 'textarea' ? <textarea className="field min-h-24 py-3" value={form[field.name] ?? ''} onChange={(event) => setForm({ ...form, [field.name]: event.target.value })} required={field.required || (!modal.item && field.requiredNew)} /> : <input className="field" type={field.type || 'text'} value={form[field.name] ?? ''} onChange={(event) => setForm({ ...form, [field.name]: field.type === 'number' ? Number(event.target.value) : event.target.value })} required={field.required || (!modal.item && field.requiredNew)} minLength={field.minLength} />}</label>)}
          <div className="flex justify-end gap-2 pt-2"><button type="button" className="btn-secondary" onClick={() => setModal({ open: false, item: null })}>Hủy</button><button className="btn-primary" disabled={saving}>{saving ? 'Đang lưu...' : 'Lưu thay đổi'}</button></div>
        </form>
      </Modal>
    </div>
  )
}
