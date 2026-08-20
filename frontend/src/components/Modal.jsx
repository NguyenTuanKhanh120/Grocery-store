import { X } from 'lucide-react'

export default function Modal({ open, onClose, title, description, children, size = 'md' }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/45 p-4 backdrop-blur-sm" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className={`max-h-[92vh] w-full overflow-auto rounded-[24px] bg-white shadow-2xl ${size === 'lg' ? 'max-w-3xl' : 'max-w-lg'}`} role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="sticky top-0 z-10 flex items-start justify-between border-b border-slate-100 bg-white px-6 py-5">
          <div><h2 id="modal-title" className="display text-xl font-extrabold">{title}</h2>{description && <p className="mt-1 text-sm text-slate-500">{description}</p>}</div>
          <button className="icon-btn size-9" onClick={onClose} aria-label="Đóng"><X className="size-4" /></button>
        </div>
        <div className="p-6">{children}</div>
      </section>
    </div>
  )
}
