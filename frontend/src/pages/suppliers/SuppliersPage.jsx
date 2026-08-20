import ResourcePage from '../../components/ResourcePage'
import { suppliersDemo } from '../../data/demo'

export default function SuppliersPage() {
  return <ResourcePage title="Nhà cung cấp" copy="Quản lý đối tác và thông tin liên hệ nhập hàng." endpoint="/suppliers" fallback={suppliersDemo} singular="Nhà cung cấp" columns={[
    { key: 'name', label: 'Nhà cung cấp', render: (item) => <div><p className="font-bold">{item.name}</p><p className="mt-0.5 text-xs text-slate-400">{item.email || 'Chưa có email'}</p></div> },
    { key: 'phone', label: 'Điện thoại' }, { key: 'address', label: 'Địa chỉ' },
    { key: 'status', label: 'Trạng thái', render: (item) => <span className={item.status === 'ACTIVE' ? 'badge-green' : 'badge-gray'}>{item.status === 'ACTIVE' ? 'Đang hợp tác' : 'Tạm ngưng'}</span> },
  ]} fields={[
    { name: 'name', label: 'Tên nhà cung cấp', required: true }, { name: 'phone', label: 'Số điện thoại' },
    { name: 'email', label: 'Email', type: 'email' }, { name: 'address', label: 'Địa chỉ' },
    { name: 'status', label: 'Trạng thái', type: 'select', defaultValue: 'ACTIVE', options: [{ value: 'ACTIVE', label: 'Đang hợp tác' }, { value: 'INACTIVE', label: 'Tạm ngưng' }] },
  ]} />
}
