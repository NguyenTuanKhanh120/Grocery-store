import { createContext, useCallback, useContext, useState } from 'react'
import { CheckCircle2, CircleAlert, Info, X } from 'lucide-react'

const ToastContext = createContext(() => {})

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const toast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random()
    setToasts((current) => [...current, { id, message, type }])
    window.setTimeout(() => setToasts((current) => current.filter((item) => item.id !== id)), 3500)
  }, [])

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="fixed right-4 top-4 z-[100] flex w-[min(380px,calc(100vw-2rem))] flex-col gap-2" aria-live="polite">
        {toasts.map((item) => (
          <div key={item.id} className="flex items-center gap-3 rounded-2xl border border-white/80 bg-white p-3.5 shadow-soft">
            {item.type === 'error' ? <CircleAlert className="size-5 text-rose-500" /> : item.type === 'info' ? <Info className="size-5 text-sky-500" /> : <CheckCircle2 className="size-5 text-emerald-500" />}
            <p className="flex-1 text-sm font-semibold text-slate-700">{item.message}</p>
            <button onClick={() => setToasts((current) => current.filter((toastItem) => toastItem.id !== item.id))} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100" aria-label="Đóng thông báo"><X className="size-4" /></button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export const useToast = () => useContext(ToastContext)
