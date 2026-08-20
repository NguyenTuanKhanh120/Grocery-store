import ResourcePage from '../../components/ResourcePage'
import { customersDemo } from '../../data/demo'
import { money } from '../../utils/format'

export default function CustomersPage() {
  return <ResourcePage title="Khách hàng" copy="Lưu thông tin, điểm tích lũy và lịch sử mua sắm." endpoint="/customers" fallback={customersDemo} singular="Khách hàng" columns={[
    { key: 'name', label: 'Khách hàng', render: (item) => <div className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-xl bg-brand-100 text-xs font-extrabold text-brand-700">{item.name.split(' ').slice(-2).map((word) => word[0]).join('')}</span><div><p className="font-bold">{item.name}</p><p className="mt-0.5 text-xs text-slate-400">{item.email || 'Chưa có email'}</p></div></div> },
    { key: 'phone', label: 'Điện thoại' }, { key: 'points', label: 'Điểm', render: (item) => <span className="font-bold text-amber-600">{item.points || 0} điểm</span> },
    { key: 'totalSpent', label: 'Tổng chi tiêu', render: (item) => <span className="font-bold">{money(item.totalSpent)}</span> },
  ]} fields={[
    { name: 'name', label: 'Họ và tên', required: true }, { name: 'phone', label: 'Số điện thoại', required: true },
    { name: 'email', label: 'Email', type: 'email' }, { name: 'address', label: 'Địa chỉ' },
    { name: 'status', label: 'Trạng thái', type: 'select', defaultValue: 'ACTIVE', options: [{ value: 'ACTIVE', label: 'Đang hoạt động' }, { value: 'INACTIVE', label: 'Tạm ngưng' }] },
  ]} />
}
