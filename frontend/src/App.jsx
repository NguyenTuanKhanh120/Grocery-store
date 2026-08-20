import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './layouts/AppLayout'
import { AdminRoute, ProtectedRoute } from './routes/ProtectedRoute'
import { useAuth } from './services/AuthContext'

const LoginPage = lazy(() => import('./pages/auth/LoginPage'))
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage'))
const DashboardPage = lazy(() => import('./pages/dashboard/DashboardPage'))
const ProductsPage = lazy(() => import('./pages/products/ProductsPage'))
const CategoriesPage = lazy(() => import('./pages/categories/CategoriesPage'))
const SuppliersPage = lazy(() => import('./pages/suppliers/SuppliersPage'))
const CustomersPage = lazy(() => import('./pages/customers/CustomersPage'))
const EmployeesPage = lazy(() => import('./pages/employees/EmployeesPage'))
const ImportsPage = lazy(() => import('./pages/imports/ImportsPage'))
const InventoryPage = lazy(() => import('./pages/inventory/InventoryPage'))
const InvoicesPage = lazy(() => import('./pages/invoices/InvoicesPage'))
const PosPage = lazy(() => import('./pages/pos/PosPage'))
const StatisticsPage = lazy(() => import('./pages/statistics/StatisticsPage'))

export default function App() {
  return (
    <Suspense fallback={<div className="grid min-h-screen place-items-center bg-cream"><div className="text-center"><span className="mx-auto block size-10 animate-spin rounded-full border-4 border-brand-100 border-t-brand-600" /><p className="mt-3 text-sm font-bold text-slate-500">Đang mở Grovia...</p></div></div>}><Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route index element={<RoleHome />} />
          <Route path="pos" element={<PosPage />} />
          <Route path="products" element={<ProductsPage />} />
          <Route path="customers" element={<CustomersPage />} />
          <Route path="invoices" element={<InvoicesPage />} />
          <Route element={<AdminRoute />}>
            <Route path="categories" element={<CategoriesPage />} />
            <Route path="suppliers" element={<SuppliersPage />} />
            <Route path="employees" element={<EmployeesPage />} />
            <Route path="imports" element={<ImportsPage />} />
            <Route path="inventory" element={<InventoryPage />} />
            <Route path="statistics" element={<StatisticsPage />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes></Suspense>
  )
}

function RoleHome() {
  const { user } = useAuth()
  return user?.role === 'ADMIN' ? <DashboardPage /> : <Navigate to="/pos" replace />
}
