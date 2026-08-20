import ResourcePage from '../../components/ResourcePage'
import { usersDemo } from '../../data/demo'

export default function EmployeesPage() {
  return <ResourcePage title="Nhân viên" copy="Quản lý tài khoản, vai trò và trạng thái làm việc." endpoint="/users" fallback={usersDemo} singular="Nhân viên" deleteLabel="Khóa / mở" columns={[
    { key: 'fullName', label: 'Nhân viên', render: (item) => <div><p className="font-bold">{item.fullName}</p><p className="mt-0.5 text-xs text-slate-400">@{item.username}</p></div> },
    { key: 'phone', label: 'Điện thoại' },
    { key: 'role', label: 'Vai trò', render: (item) => <span className={item.role === 'ADMIN' ? 'badge-amber' : 'badge-gray'}>{item.role === 'ADMIN' ? 'Quản trị viên' : 'Người dùng'}</span> },
    { key: 'status', label: 'Trạng thái', render: (item) => <span className={item.status === 'ACTIVE' ? 'badge-green' : 'badge-red'}>{item.status === 'ACTIVE' ? 'Đang hoạt động' : 'Đã khóa'}</span> },
  ]} fields={[
    { name: 'fullName', label: 'Họ và tên', required: true }, { name: 'username', label: 'Tên đăng nhập', required: true },
    { name: 'password', label: 'Mật khẩu', type: 'password', minLength: 6, requiredNew: true }, { name: 'phone', label: 'Số điện thoại' }, { name: 'email', label: 'Email', type: 'email' },
    { name: 'role', label: 'Vai trò', type: 'select', defaultValue: 'USER', options: [{ value: 'USER', label: 'Người dùng' }, { value: 'ADMIN', label: 'Quản trị viên' }] },
    { name: 'status', label: 'Trạng thái', type: 'select', defaultValue: 'ACTIVE', options: [{ value: 'ACTIVE', label: 'Đang hoạt động' }, { value: 'LOCKED', label: 'Đã khóa' }] },
  ]} />
}
