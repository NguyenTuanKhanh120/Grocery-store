import { useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  BarChart3, Boxes, CircleDollarSign, ContactRound, Gauge,
  LayoutGrid, LogOut, Menu, PackageOpen, ReceiptText, ShoppingBasket,
  Store, Tags, Truck, UsersRound, X,
} from 'lucide-react'
import { useAuth } from '../services/AuthContext'

const navigation = [
  { to: '/', label: 'Tổng quan', icon: Gauge },
  { to: '/pos', label: 'Bán hàng', icon: ShoppingBasket },
  { to: '/products', label: 'Sản phẩm', icon: Boxes },
  { to: '/categories', label: 'Danh mục', icon: Tags, admin: true },
  { to: '/imports', label: 'Nhập kho', icon: PackageOpen, admin: true },
  { to: '/inventory', label: 'Tồn kho', icon: LayoutGrid, admin: true },
  { to: '/invoices', label: 'Hóa đơn', icon: ReceiptText },
  { to: '/customers', label: 'Khách hàng', icon: ContactRound },
  { to: '/suppliers', label: 'Nhà cung cấp', icon: Truck, admin: true },
  { to: '/employees', label: 'Nhân viên', icon: UsersRound, admin: true },
  { to: '/statistics', label: 'Thống kê', icon: BarChart3, admin: true },
]

export default function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { user, logout } = useAuth()
  const location = useLocation()
  const current = navigation.find((item) => item.to === location.pathname)?.label || 'Quản lý cửa hàng'
  const allowed = navigation.filter((item) => !item.admin || user?.role === 'ADMIN')

  return (
    <div className="min-h-screen bg-cream">
      {mobileOpen && <button className="fixed inset-0 z-30 bg-ink/40 lg:hidden" onClick={() => setMobileOpen(false)} aria-label="Đóng menu" />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-[268px] flex-col bg-brand-900 px-4 py-5 text-white transition-transform lg:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-2xl bg-citrus text-brand-900 shadow-lg shadow-black/10"><Store className="size-5" strokeWidth={2.5} /></span><div><div className="display text-xl font-extrabold leading-none">grovia</div><div className="mt-1 text-[10px] font-bold uppercase tracking-[.18em] text-emerald-200/70">Retail system</div></div></div>
          <button className="rounded-xl p-2 text-emerald-100 hover:bg-white/10 lg:hidden" onClick={() => setMobileOpen(false)}><X className="size-5" /></button>
        </div>

        <nav className="no-scrollbar mt-8 flex-1 space-y-1 overflow-y-auto" aria-label="Điều hướng chính">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[.18em] text-emerald-200/50">Không gian làm việc</p>
          {allowed.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === '/'} onClick={() => setMobileOpen(false)} className={({ isActive }) => `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${isActive ? 'bg-white text-brand-900 shadow-lg shadow-black/10' : 'text-emerald-50/75 hover:bg-white/10 hover:text-white'}`}>
              <Icon className="size-[18px]" /><span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="rounded-2xl border border-white/10 bg-white/[.07] p-3">
          <div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-citrus font-display text-sm font-extrabold text-brand-900">{user?.fullName?.split(' ').slice(-2).map((word) => word[0]).join('') || 'AD'}</span><div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{user?.fullName}</p><p className="text-xs text-emerald-100/60">{user?.role === 'ADMIN' ? 'Quản trị viên' : 'Người dùng'}</p></div><button onClick={logout} className="rounded-lg p-2 text-emerald-100/70 hover:bg-white/10 hover:text-white" aria-label="Đăng xuất"><LogOut className="size-4" /></button></div>
        </div>
      </aside>

      <div className="lg:pl-[268px]">
        <header className="sticky top-0 z-20 flex h-[72px] items-center gap-3 border-b border-slate-200/70 bg-cream/90 px-4 backdrop-blur-xl sm:px-7 lg:px-9">
          <button className="icon-btn lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Mở menu"><Menu className="size-5" /></button>
          <div className="min-w-0 flex-1"><p className="text-[11px] font-bold uppercase tracking-[.12em] text-slate-400">Grovia Mart</p><h1 className="truncate font-display text-base font-extrabold sm:text-lg">{current}</h1></div>
        </header>
        <main className="p-4 sm:p-7 lg:p-9"><Outlet /></main>
      </div>
    </div>
  )
}
