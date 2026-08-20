import ResourcePage from '../../components/ResourcePage'
import { categoriesDemo } from '../../data/demo'

export default function CategoriesPage() {
  return <ResourcePage title="Danh mục sản phẩm" copy="Tổ chức sản phẩm để tìm kiếm và báo cáo chính xác hơn." endpoint="/categories" fallback={categoriesDemo} singular="Danh mục" columns={[
    { key: 'name', label: 'Tên danh mục', render: (item) => <div><p className="font-bold">{item.name}</p><p className="mt-0.5 text-xs text-slate-400">{item.description || 'Chưa có mô tả'}</p></div> },
    { key: 'status', label: 'Trạng thái', render: (item) => <span className={item.status === 'ACTIVE' ? 'badge-green' : 'badge-gray'}>{item.status === 'ACTIVE' ? 'Đang hoạt động' : 'Tạm ngưng'}</span> },
    { key: 'createdAt', label: 'Ngày tạo', render: (item) => <span className="text-slate-500">{item.createdAt ? new Date(item.createdAt).toLocaleDateString('vi-VN') : '—'}</span> },
  ]} fields={[
    { name: 'name', label: 'Tên danh mục', required: true }, { name: 'description', label: 'Mô tả', type: 'textarea' },
    { name: 'status', label: 'Trạng thái', type: 'select', defaultValue: 'ACTIVE', options: [{ value: 'ACTIVE', label: 'Đang hoạt động' }, { value: 'INACTIVE', label: 'Tạm ngưng' }] },
  ]} />
}
