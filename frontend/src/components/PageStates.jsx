import { CircleAlert, Inbox, LoaderCircle, RefreshCw } from 'lucide-react'

export function PageLoading({ rows = 5 }) {
  return <div className="panel space-y-3 p-5">{Array.from({ length: rows }).map((_, index) => <div key={index} className="skeleton h-14" />)}</div>
}

export function EmptyState({ title = 'Chưa có dữ liệu', copy = 'Dữ liệu mới sẽ xuất hiện tại đây.', action }) {
  return <div className="grid min-h-64 place-items-center rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center"><div><span className="mx-auto grid size-12 place-items-center rounded-2xl bg-slate-100 text-slate-500"><Inbox className="size-6" /></span><h3 className="mt-4 font-bold">{title}</h3><p className="mt-1 max-w-sm text-sm text-slate-500">{copy}</p>{action && <div className="mt-4">{action}</div>}</div></div>
}

export function ErrorState({ onRetry }) {
  return <div className="grid min-h-64 place-items-center rounded-2xl border border-rose-100 bg-rose-50/50 p-8 text-center"><div><CircleAlert className="mx-auto size-8 text-rose-500" /><h3 className="mt-3 font-bold">Không thể tải dữ liệu</h3><p className="mt-1 text-sm text-slate-500">Vui lòng kiểm tra kết nối backend và thử lại.</p>{onRetry && <button className="btn-secondary mt-4" onClick={onRetry}><RefreshCw className="size-4" /> Thử lại</button>}</div></div>
}

export function LoadingButton({ loading, children, ...props }) {
  return <button {...props} disabled={loading || props.disabled}>{loading && <LoaderCircle className="size-4 animate-spin" />}{children}</button>
}
